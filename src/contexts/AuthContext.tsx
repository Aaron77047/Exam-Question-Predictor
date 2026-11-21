import React, { createContext, useState, useContext, useEffect } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  db,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
} from '../firebase';
import { clearAllDatabaseData } from '../data/sampleExams';

export interface User {
  uid: string;
  username: string;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
}

interface AuthContextType {
  currentUser: User | null;
  isAuthModalOpen: boolean;
  isAuthLoading: boolean;
  isAuthenticating: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  deleteProfile: () => Promise<void>;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function buildSafeDisplayName(rawName: string | null | undefined): string {
  const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
  if (!trimmed) return 'User';
  return trimmed.slice(0, 99);
}

function buildSafeUserDocument(firebaseUser: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}) {
  const payload: Record<string, unknown> = {
    uid: firebaseUser.uid,
    displayName: buildSafeDisplayName(firebaseUser.displayName),
    createdAt: new Date().toISOString(),
    role: 'user',
  };

  if (typeof firebaseUser.email === 'string' && firebaseUser.email.trim().length > 0) {
    payload.email = firebaseUser.email.trim().slice(0, 254);
  }

  if (
    typeof firebaseUser.photoURL === 'string' &&
    /^https:\/\//i.test(firebaseUser.photoURL) &&
    firebaseUser.photoURL.length <= 1024
  ) {
    payload.photoURL = firebaseUser.photoURL;
  }

  return payload;
}

function getSafeAuthErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in was cancelled. Please try again when ready.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while signing in. Please check your connection and try again.';
  }
  return 'Unable to sign in right now. Please try again.';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setIsAuthLoading(false);
        return;
      }

      const fallbackUser: User = {
        uid: firebaseUser.uid,
        username: buildSafeDisplayName(firebaseUser.displayName),
        email: firebaseUser.email ?? null,
        photoURL: firebaseUser.photoURL ?? null,
        emailVerified: Boolean(firebaseUser.emailVerified),
        isAnonymous: Boolean(firebaseUser.isAnonymous),
      };

      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          const data = userDoc.data();
          setCurrentUser({
            ...fallbackUser,
            username: buildSafeDisplayName(
              typeof data.displayName === 'string'
                ? data.displayName
                : firebaseUser.displayName
            ),
          });
        } else {
          const profileDoc = buildSafeUserDocument(firebaseUser);
          await setDoc(userRef, profileDoc);
          setCurrentUser(fallbackUser);
        }
      } catch (error) {
        const code =
          error && typeof error === 'object' && 'code' in error
            ? String((error as { code?: unknown }).code)
            : 'profile-sync-failed';
        console.warn('User profile sync fallback active', { code });
        setCurrentUser(fallbackUser);
      } finally {
        setIsAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setAuthError(null);
    setIsAuthenticating(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setIsAuthModalOpen(false);
    } catch (error) {
      setAuthError(getSafeAuthErrorMessage(error));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      console.warn('Sign-out failed');
    }
  };

  const deleteProfile = async () => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
      const uid = firebaseUser.uid;
      try {
        const historySnap = await getDocs(collection(db, `users/${uid}/history`));
        await Promise.all(
          historySnap.docs.map((entryDoc) =>
            deleteDoc(doc(db, `users/${uid}/history`, entryDoc.id))
          )
        );
        await deleteDoc(doc(db, 'users', uid));
      } catch (err) {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code?: unknown }).code)
            : 'delete-profile-failed';
        console.warn('Failed to delete remote user profile data', { code });
      }
      try {
        await signOut(auth);
      } catch {
        console.warn('Sign-out after profile deletion failed');
      }
    }
    clearAllDatabaseData();
    setCurrentUser(null);
  };

  const openAuthModal = () => {
    setAuthError(null);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthError(null);
    setIsAuthModalOpen(false);
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthModalOpen,
        isAuthLoading,
        isAuthenticating,
        authError,
        loginWithGoogle,
        logout,
        deleteProfile,
        openAuthModal,
        closeAuthModal,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
