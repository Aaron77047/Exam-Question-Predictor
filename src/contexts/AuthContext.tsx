import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, googleProvider, signInWithPopup, onAuthStateChanged, signOut, db, doc, setDoc, getDoc } from '../firebase';

interface User {
    uid: string;
    username: string;
    email: string | null;
    photoURL: string | null;
}

interface AuthContextType {
    currentUser: User | null;
    isAuthModalOpen: boolean;
    isAuthLoading: boolean;
    login: (username: string) => void;
    loginWithGoogle: () => Promise<void>;
    logout: () => void;
    openAuthModal: () => void;
    closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
    const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Check if user profile exists in Firestore
                const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setCurrentUser({
                        uid: firebaseUser.uid,
                        username: data.displayName || firebaseUser.displayName || 'User',
                        email: firebaseUser.email,
                        photoURL: firebaseUser.photoURL
                    });
                } else {
                    // Create basic profile if it doesn't exist
                    const newUser = {
                        uid: firebaseUser.uid,
                        username: firebaseUser.displayName || 'User',
                        email: firebaseUser.email,
                        photoURL: firebaseUser.photoURL
                    };
                    await setDoc(doc(db, 'users', firebaseUser.uid), {
                        uid: firebaseUser.uid,
                        displayName: newUser.username,
                        email: newUser.email,
                        photoURL: newUser.photoURL,
                        createdAt: new Date().toISOString()
                    });
                    setCurrentUser(newUser);
                }
            } else {
                setCurrentUser(null);
            }
            setIsAuthLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = (username: string) => {
        // This app currently prioritizes Google Sign-in for Firebase
        // But we can support a "local" mode or just update the display name if logged in
        console.log("Manual registration not fully implemented with Firebase yet. Use Google Sign-in.");
        closeAuthModal();
    };

    const loginWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            closeAuthModal();
        } catch (error) {
            console.error("Google Sign-in Error:", error);
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Logout Error:", error);
        }
    };
    
    const openAuthModal = () => setIsAuthModalOpen(true);
    const closeAuthModal = () => setIsAuthModalOpen(false);

    return (
        <AuthContext.Provider value={{ 
            currentUser, 
            isAuthModalOpen, 
            isAuthLoading,
            login, 
            loginWithGoogle, 
            logout, 
            openAuthModal, 
            closeAuthModal 
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
