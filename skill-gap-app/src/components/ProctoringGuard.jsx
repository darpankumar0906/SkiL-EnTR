import { useProctoringGuard } from '../hooks/useProctoringGuard';

export default function ProctoringGuard({ children, onForceClose, enabled = true }) {
  const { status, warnings, lastViolation, error, videoRef, acknowledgeWarning } = useProctoringGuard({
    onForceClose,
    enabled,
  });

  if (!enabled) return children;

  // Video element - hidden during permission request, shown in overlay when ready
  const videoEl = (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      width={128}
      height={96}
      className={`block object-cover ${status === 'requesting' ? 'invisible absolute' : 'w-full h-full'}`}
      style={{ transform: 'scaleX(-1)', minWidth: 128, minHeight: 96 }}
    />
  );

  // Permission/error state
  if (status === 'requesting') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        {videoEl}
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 max-w-md text-center">
          <h2 className="text-xl font-semibold text-slate-100 mb-2">Camera & Microphone Required</h2>
          <p className="text-slate-400 mb-4">
            Please allow camera and microphone access to continue. Face monitoring helps ensure assessment integrity.
          </p>
          <div className="flex justify-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-slate-500 text-sm">Waiting for permission...</span>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-8 max-w-md text-center">
          <h2 className="text-xl font-semibold text-rose-400 mb-2">Access Required</h2>
          <p className="text-slate-300 mb-4">{error}</p>
          <p className="text-slate-500 text-sm">
            Enable camera and microphone in your browser settings, then refresh and try again.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'closed') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
        <div className="rounded-xl border border-rose-500/50 bg-rose-500/10 p-8 max-w-md text-center">
          <h2 className="text-xl font-semibold text-rose-400 mb-2">Assessment Closed</h2>
          <p className="text-slate-300 mb-4">
            Your face was not detected multiple times. The assessment has been automatically closed for integrity.
          </p>
          <p className="text-slate-500 text-sm">Please keep your face visible to the camera during assessments.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Camera preview - small corner overlay */}
      <div className="fixed top-4 right-4 z-50 rounded-lg overflow-hidden border-2 border-slate-600 shadow-lg bg-slate-900 w-[128px] h-[96px] flex items-center justify-center">
        {videoEl}
        <div className="absolute bottom-0 left-0 right-0 bg-slate-900/80 px-2 py-1 text-xs text-slate-400 flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${status === 'ready' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {warnings > 0 && <span>Warning {warnings}/{2}</span>}
        </div>
      </div>

      {/* Warning modal */}
      {status === 'warning' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4">
          <div className="rounded-xl border-2 border-amber-500 bg-slate-800 p-6 max-w-sm text-center shadow-xl">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-lg font-semibold text-amber-400 mb-2">
              {lastViolation === 'multiple_faces'
                ? 'Multiple Faces Detected'
                : lastViolation === 'face_movement'
                  ? 'Face Movement Detected'
                  : lastViolation === 'unauthorized_face'
                    ? 'Unauthorized Face Detected'
                    : 'Face Not Detected'}
            </h2>
            <p className="text-slate-300 text-sm mb-4">
              {lastViolation === 'multiple_faces'
                ? 'Only one person should be visible. Remove others from the camera view.'
                : lastViolation === 'face_movement'
                  ? 'Keep your face still and visible. Avoid sudden head movement.'
                  : lastViolation === 'unauthorized_face'
                    ? 'Only the authorized person can use this camera. Return to your seat or the assessment will be closed.'
                    : 'Keep your face visible to the camera.'}
              {' '}After {2 - warnings} more warning{2 - warnings === 1 ? '' : 's'}, the assessment will be closed.
            </p>
            <button
              onClick={acknowledgeWarning}
              className="w-full rounded-lg bg-amber-600 px-4 py-3 font-medium text-white hover:bg-amber-500 transition"
            >
              I understand
            </button>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
