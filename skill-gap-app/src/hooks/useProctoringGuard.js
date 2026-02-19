import { useEffect, useRef, useState, useCallback } from 'react';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

const WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';
const FACE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';

const NO_FACE_THRESHOLD_MS = 2000; // 2 seconds without face = warning
const MAX_WARNINGS = 2;
const FACE_MOVEMENT_THRESHOLD = 0.15; // 15% of frame width/height = significant movement
const UNAUTHORIZED_FACE_ASPECT_DIFF = 0.25; // face bbox aspect ratio difference = different person
const UNAUTHORIZED_FACE_SIZE_DIFF = 0.35; // relative face size difference = different person

export function useProctoringGuard({ onForceClose, enabled = true }) {
  const [status, setStatus] = useState('idle'); // idle | requesting | ready | warning | closed | error
  const [warnings, setWarnings] = useState(0);
  const [lastViolation, setLastViolation] = useState(null); // 'multiple_faces' | 'face_movement' | 'no_face' | 'unauthorized_face'
  const [error, setError] = useState(null);

  const videoRef = useRef(null); // Caller must render <video ref={videoRef} /> for preview
  const streamRef = useRef(null);
  const faceDetectorRef = useRef(null);
  const rafRef = useRef(null);
  const lastFaceAtRef = useRef(Date.now());
  const lastFaceCenterRef = useRef(null); // { x, y } - pixels
  const authorizedFaceRef = useRef(null); // { aspect, relWidth } - first face = authorized
  const activeRef = useRef(true);
  const statusRef = useRef(status);

  const cleanup = useCallback(() => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const forceClose = useCallback(() => {
    activeRef.current = false;
    setStatus('closed');
    cleanup();
    onForceClose?.();
  }, [cleanup, onForceClose]);

  useEffect(() => {
    if (!enabled) return;

    let mounted = true;
    activeRef.current = true;

    async function init() {
      try {
        setStatus('requesting');
        setError(null);

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 320, height: 240 },
          audio: true,
        });

        if (!mounted || !activeRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
        const detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: { modelAssetPath: FACE_MODEL },
          runningMode: 'VIDEO',
        });

        if (!mounted || !activeRef.current) return;
        faceDetectorRef.current = detector;

        // Attach stream to video - retry a few times in case React hasn't mounted yet
        const attachStream = () => {
          const el = videoRef.current;
          const s = streamRef.current;
          if (el && s) {
            if (!el.srcObject) {
              el.srcObject = s;
              el.play().catch(() => {});
            }
            return true;
          }
          return false;
        };
        if (!attachStream()) {
          const id = setInterval(() => {
            if (attachStream()) clearInterval(id);
          }, 50);
          setTimeout(() => clearInterval(id), 500);
        }

        if (!mounted || !activeRef.current) return;

        setStatus('ready');
        lastFaceAtRef.current = Date.now();

        // Start detection loop after React has rendered the new video (status=ready)
        const startDetection = () => {
          function detectLoop() {
            if (!activeRef.current) return;

            const videoEl = videoRef.current;
            if (!videoEl || !videoEl.srcObject) {
              rafRef.current = requestAnimationFrame(detectLoop);
              return;
            }
            if (videoEl.readyState < 1) {
              rafRef.current = requestAnimationFrame(detectLoop);
              return;
            }
            if (videoEl.paused && videoEl.readyState >= 1) {
              videoEl.play().catch(() => {});
            }

            // Don't trigger new warnings while user is viewing the warning modal
            if (statusRef.current === 'warning') {
              rafRef.current = requestAnimationFrame(detectLoop);
              return;
            }

            try {
            const now = Date.now();
            const result = faceDetectorRef.current?.detectForVideo?.(videoEl, now);
            const detections = result?.detections ?? [];
            const videoW = videoEl.videoWidth || 320;
            const videoH = videoEl.videoHeight || 240;

            // Multiple faces → warn immediately
            if (detections.length > 1) {
              lastFaceAtRef.current = now;
              lastFaceCenterRef.current = null;
              statusRef.current = 'warning';
              setLastViolation('multiple_faces');
              setWarnings((w) => {
                const next = w + 1;
                if (next >= MAX_WARNINGS) {
                  setTimeout(() => forceClose(), 0);
                  return next;
                }
                setStatus('warning');
                return next;
              });
              rafRef.current = requestAnimationFrame(detectLoop);
              return;
            }

            if (detections.length === 1) {
              const det = detections[0];
              const box = det?.boundingBox;
              if (!box || !box.width || !box.height) {
                lastFaceAtRef.current = now;
                rafRef.current = requestAnimationFrame(detectLoop);
                return;
              }
              const centerX = box.originX + box.width / 2;
              const centerY = box.originY + box.height / 2;
              const aspect = box.width / box.height;
              const relWidth = box.width / videoW;

              // First face = authorize it. Different face later = unauthorized
              const authorized = authorizedFaceRef.current;
              if (!authorized) {
                authorizedFaceRef.current = { aspect, relWidth };
              } else {
                const aspectDiff = Math.abs(aspect - authorized.aspect);
                const sizeDiff = Math.abs(relWidth - authorized.relWidth);
                if (aspectDiff > UNAUTHORIZED_FACE_ASPECT_DIFF || sizeDiff > UNAUTHORIZED_FACE_SIZE_DIFF) {
                  lastFaceAtRef.current = now;
                  lastFaceCenterRef.current = { x: centerX, y: centerY };
                  statusRef.current = 'warning';
                  setLastViolation('unauthorized_face');
                  setWarnings((w) => {
                    const next = w + 1;
                    if (next >= MAX_WARNINGS) {
                      setTimeout(() => forceClose(), 0);
                      return next;
                    }
                    setStatus('warning');
                    return next;
                  });
                  rafRef.current = requestAnimationFrame(detectLoop);
                  return;
                }
              }

              // Face movement → warn immediately (significant position change)
              const prev = lastFaceCenterRef.current;
              if (prev != null) {
                const dx = Math.abs(centerX - prev.x) / videoW;
                const dy = Math.abs(centerY - prev.y) / videoH;
                if (dx > FACE_MOVEMENT_THRESHOLD || dy > FACE_MOVEMENT_THRESHOLD) {
                  lastFaceCenterRef.current = { x: centerX, y: centerY };
                  lastFaceAtRef.current = now;
                  statusRef.current = 'warning';
                  setLastViolation('face_movement');
                  setWarnings((w) => {
                    const next = w + 1;
                    if (next >= MAX_WARNINGS) {
                      setTimeout(() => forceClose(), 0);
                      return next;
                    }
                    setStatus('warning');
                    return next;
                  });
                  rafRef.current = requestAnimationFrame(detectLoop);
                  return;
                }
              }
              lastFaceCenterRef.current = { x: centerX, y: centerY };
              lastFaceAtRef.current = now;
            } else {
              lastFaceCenterRef.current = null;
              const elapsed = now - lastFaceAtRef.current;
              if (elapsed >= NO_FACE_THRESHOLD_MS) {
                lastFaceAtRef.current = now;
                statusRef.current = 'warning';
                setLastViolation('no_face');
                setWarnings((w) => {
                  const next = w + 1;
                  if (next >= MAX_WARNINGS) {
                    setTimeout(() => forceClose(), 0);
                    return next;
                  }
                  setStatus('warning');
                  return next;
                });
              }
            }
            } catch (e) {
              if (process.env.NODE_ENV === 'development') console.warn('Face detection:', e);
            }

            rafRef.current = requestAnimationFrame(detectLoop);
          }
          rafRef.current = requestAnimationFrame(detectLoop);
        };

        setTimeout(startDetection, 300);
      } catch (err) {
        if (mounted) {
          setError(err.message || 'Could not access camera or microphone');
          setStatus('error');
        }
      }
    }

    init();
    return () => {
      mounted = false;
      cleanup();
    };
  }, [enabled, forceClose]);

  statusRef.current = status;

  const acknowledgeWarning = useCallback(() => {
    statusRef.current = 'ready';
    setStatus('ready');
  }, []);

  // Attach stream to video when it mounts (e.g. after transition from requesting to ready)
  useEffect(() => {
    if (status !== 'ready' && status !== 'warning') return;
    const attach = () => {
      const videoEl = videoRef.current;
      const stream = streamRef.current;
      if (videoEl && stream) {
        videoEl.srcObject = stream;
        videoEl.play().catch(() => {});
      }
    };
    attach();
    // Retry after a tick - new video may not have mounted yet
    const t = setTimeout(attach, 100);
    return () => clearTimeout(t);
  }, [status]);

  return {
    status,
    warnings,
    lastViolation,
    error,
    videoRef,
    acknowledgeWarning,
    forceClose,
  };
}
