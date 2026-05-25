import React, { createContext, useContext, useState } from 'react';
import { grantAdCredits } from '../services/firebaseUserHandler';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { MAX_USER_PROMPTS } from '../utils/chatLimit';
import analyticsService from '../services/analytics.service';

interface AdContextType {
    inputCount: number;
    incrementInputCount: () => void;
    showInterstitial: boolean;
    setShowInterstitial: (visible: boolean) => void;
    showRewarded: boolean;
    setShowRewarded: (visible: boolean) => void;
    handleAdSequenceComplete: () => void;
    grantReward: (rewardId: string) => Promise<boolean>;
    resetInputCount: () => void;
    setRewardCallback: (cb: (() => void) | null) => void;
    isPaidUser: boolean;
}

const AdContext = createContext<AdContextType | undefined>(undefined);

import { getFirestore, doc, onSnapshot } from '@react-native-firebase/firestore';

export const AdProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [inputCount, setInputCount] = useState(0);
    const [showInterstitial, setShowInterstitial] = useState(false);
    const [showRewarded, setShowRewarded] = useState(false);
    const [rewardCallback, setRewardCallback] = useState<(() => void) | null>(null);
    const [isPaidUser, setIsPaidUser] = useState(false);

    // Sync paid status globally
    React.useEffect(() => {
        const auth = getAuth();

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setIsPaidUser(false);
                return;
            }

            const db = getFirestore();
            const userRef = doc(db, 'users', user.uid);

            const unsubscribeFirestore = onSnapshot(userRef, (snapshot) => {
                if (snapshot && snapshot.exists()) {
                    const data = snapshot.data();
                    const paidCredits = data?.credits?.paid ?? 0;
                    setIsPaidUser(paidCredits > 0);
                } else {
                    setIsPaidUser(false);
                }
            });

            return () => unsubscribeFirestore();
        });

        return () => unsubscribeAuth();
    }, []);

    const incrementInputCount = () => {
        if (isPaidUser) return; // Never increment for paid users

        setInputCount(prev => {
            const newCount = prev + 1;
            if (newCount >= MAX_USER_PROMPTS) {
                return MAX_USER_PROMPTS; // Stay at max until reset
            }
            return newCount;
        });
    };

    const resetInputCount = () => {
        setInputCount(0);
    };

    const handleAdSequenceComplete = () => {
        setShowInterstitial(false);
        setShowRewarded(true);
    };

    const grantReward = async (rewardId: string) => {
        const auth = getAuth();
        const user = auth.currentUser; // Get the current user directly
        if (user) {
            const result = await grantAdCredits(user.uid, rewardId);
            if (result) {
                // Log reward event
                await analyticsService.logEvent('reward_granted', {
                    amount: 1,
                    total_credits: result.total
                });

                resetInputCount();
                if (rewardCallback) {
                    console.log('🎁 Triggering Reward Callback');
                    rewardCallback();
                    setRewardCallback(null);
                }
                return true;
            }
        }
        return false;
    };

    return (
        <AdContext.Provider
            value={{
                inputCount,
                incrementInputCount,
                showInterstitial,
                setShowInterstitial,
                showRewarded,
                setShowRewarded,
                handleAdSequenceComplete,
                grantReward,
                resetInputCount,
                setRewardCallback,
                isPaidUser,
            }}
        >
            {children}
        </AdContext.Provider>
    );
};

export const useAds = () => {
    const context = useContext(AdContext);
    if (!context) {
        throw new Error('useAds must be used within an AdProvider');
    }
    return context;
};
