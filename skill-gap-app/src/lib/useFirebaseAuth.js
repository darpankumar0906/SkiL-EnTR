import { useEffect } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, hasFirebaseConfig } from './firebase';
import { useAppStore } from '../store/useAppStore';

export function useFirebaseAuth() {
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({
          uid: user.uid,
          name: user.displayName ?? user.email ?? 'User',
          email: user.email ?? '',
        });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsub();
  }, [setCurrentUser]);
}

export async function logout() {
  try {
    if (auth) await firebaseSignOut(auth);
  } catch (_) {}
  useAppStore.getState().logout();
}
