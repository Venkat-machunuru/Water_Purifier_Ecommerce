import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/config/firebase';
import { generateReferralCode } from '@shared/utils';
import type { GeoAddress, UserProfile } from '@shared/models';
import { registerAndSavePushToken } from '@/services/notificationService';
import { applyReferralCredit } from '@/services/orderService';

export interface RegisterCustomerInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  referralCodeUsed?: string;
}

export interface RegisterDealerInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  businessName: string;
  gstNumber: string;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerCustomer: (input: RegisterCustomerInput) => Promise<void>;
  registerDealer: (input: RegisterDealerInput) => Promise<void>;
  saveUserAddress: (address: GeoAddress) => Promise<void>;
  updateUserProfile: (updates: { name: string; phone: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }

    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(fbUser);
      registerAndSavePushToken(fbUser.uid).catch(() => {});

      // Real-time subscription on users/{uid} enables live Dealer approval unlock!
      unsubProfile = onSnapshot(
        doc(db!, 'users', fbUser.uid),
        async (snap) => {
          if (snap.exists()) {
            setProfile({ ...(snap.data() as UserProfile), uid: snap.id });
          } else {
            // Recover profile if Auth user exists without a Firestore doc
            const fallbackName =
              fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer';
            const recovered: UserProfile = {
              uid: fbUser.uid,
              name: fallbackName,
              email: (fbUser.email || '').toLowerCase(),
              phone: fbUser.phoneNumber || '',
              role: 'Customer',
              dealerStatus: null,
              referralCode: generateReferralCode(fallbackName),
              rewardPoints: 0,
              createdAt: serverTimestamp(),
            };
            await setDoc(doc(db!, 'users', fbUser.uid), recovered).catch(() => {});
            setProfile(recovered);
          }
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured');
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerCustomer = async (input: RegisterCustomerInput) => {
    if (!auth || !db) throw new Error('Firebase is not configured');
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim(),
      input.password
    );
    const uid = cred.user.uid;
    const refUsed = input.referralCodeUsed?.trim().toUpperCase();
    const newProfile: UserProfile = {
      uid,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      role: 'Customer',
      dealerStatus: null,
      referralCode: generateReferralCode(input.name),
      ...(refUsed ? { referredBy: refUsed } : {}),
      rewardPoints: 0,
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', uid), newProfile);

    if (input.referralCodeUsed?.trim()) {
      await applyReferralCredit(uid, input.referralCodeUsed).catch(() => {});
    }
  };

  const registerDealer = async (input: RegisterDealerInput) => {
    if (!auth || !db) throw new Error('Firebase is not configured');
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim(),
      input.password
    );
    const uid = cred.user.uid;
    const newProfile: UserProfile = {
      uid,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      role: 'Dealer',
      dealerStatus: 'PENDING',
      businessName: input.businessName.trim(),
      gstNumber: input.gstNumber.trim().toUpperCase(),
      referralCode: generateReferralCode(input.businessName || input.name),
      rewardPoints: 0,
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', uid), newProfile);
  };

  const saveUserAddress = async (address: GeoAddress) => {
    if (!db || !user) return;
    await updateDoc(doc(db, 'users', user.uid), {
      savedAddress: address,
    }).catch(() => {});
  };

  const updateUserProfile = async (updates: { name: string; phone: string }) => {
    if (!db || !user) throw new Error('Please sign in again.');
    await updateDoc(doc(db, 'users', user.uid), {
      name: updates.name.trim(),
      phone: updates.phone.replace(/\D/g, ''),
    });
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isConfigured: isFirebaseConfigured,
        login,
        registerCustomer,
        registerDealer,
        saveUserAddress,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
