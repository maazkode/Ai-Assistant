/**
 * firestoreUserService.ts
 * PRODUCTION HARDENED - MODULAR API (v22+)
 */

import {
    getFirestore,
    doc,
    getDoc,
    runTransaction,
    Timestamp,
    FirebaseFirestoreTypes,
    collection,
    query,
    where,
    limit,
    getDocs,
    increment,
} from '@react-native-firebase/firestore';

import { getAuth, FirebaseAuthTypes } from '@react-native-firebase/auth';
import { getFunctions, httpsCallable } from '@react-native-firebase/functions';
import messaging from '@react-native-firebase/messaging';
import { handleError } from '../utils/errorHandler';

// ─────────────────────────────────────────────
// Types & Interfaces
// ─────────────────────────────────────────────

export interface UserCredits {
    free: number;
    paid: number;
    total: number;
}

export interface DailyReward {
    adsLimit: number;
    adsUsed: number;
    lastReset: FirebaseFirestoreTypes.Timestamp;
}

export interface UserDocument {
    uid: string;
    email: string;
    displayName: string;
    photoURL: string | null;
    isPaidUser: boolean;
    credits: UserCredits;
    dailyReward: DailyReward;
    createdAt: FirebaseFirestoreTypes.Timestamp;
    updatedAt: FirebaseFirestoreTypes.Timestamp;
    lastLogin: FirebaseFirestoreTypes.Timestamp;
    fcmToken?: string;
}

export type SignInResult = { status: 'created' | 'restored' | 'updated' };

// ─────────────────────────────────────────────
// Session Cache (Prevents Spam & Race Conditions)
// ─────────────────────────────────────────────

let sessionSyncComplete = false;
let sessionFcmToken: string | null = null;
let lastSyncUid: string | null = null;

// ─────────────────────────────────────────────
// handleUserSignIn
// ─────────────────────────────────────────────

/**
 * handleUserSignIn
 * PRODUCTION HARDENED: Modular API, FCM Caching, and Idempotent Logic.
 */
export async function handleUserSignIn(): Promise<SignInResult> {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return { status: 'updated' };

    const { uid, email } = user;

    // Prevent duplicate triggers in the same session for the same user
    if (sessionSyncComplete && lastSyncUid === uid) {
        return { status: 'updated' };
    }

    const db = getFirestore();
    const userRef = doc(db, 'users', uid);
    const hashRef = doc(db, 'hash', uid);
    const now = Timestamp.now();

    try {
        // 1. Optimized FCM Token Fetch (Once per session)
        if (!sessionFcmToken) {
            try {
                sessionFcmToken = await messaging().getToken();
            } catch (e) { /* FCM optional */ }
        }

        // 2. Search Archive (Optimized Search)
        let archiveRef: FirebaseFirestoreTypes.DocumentReference | null = null;
        let archivedData: any = null;

        const directSnap = await getDoc(hashRef);
        if (directSnap.exists()) {
            archiveRef = hashRef;
            archivedData = directSnap.data();
        } else if (email) {
            const emailQuery = query(collection(db, 'hash'), where('email', '==', email.toLowerCase()), limit(1));
            const querySnap = await getDocs(emailQuery);
            if (!querySnap.empty) {
                archiveRef = querySnap.docs[0].ref;
                archivedData = querySnap.docs[0].data();
            }
        }

        // 3. Transaction: Atomic State Sync
        const result = await runTransaction(db, async (tx) => {
            const userSnap = await tx.get(userRef);

            // PHASE 1: RESTORE
            if (archivedData && archiveRef) {
                const lastReset = archivedData.dailyReward?.lastReset as FirebaseFirestoreTypes.Timestamp;
                const isExpired = !lastReset || (now.toMillis() - lastReset.toMillis() > 24 * 60 * 60 * 1000);

                const { 
                    lastLogin: archivedLastLogin, uid: archivedUid, 
                    lastLoginAt, lastDailyRewardAt, adsLastWatchedAt, 
                    restoredAt, deletedAt, fcmTokens,
                    ...cleanData 
                } = archivedData;
                
                const restored: UserDocument = {
                    uid,
                    email: email || cleanData.email || '',
                    displayName: cleanData.displayName || 'Guest',
                    photoURL: cleanData.photoURL || null,
                    isPaidUser: !!cleanData.isPaidUser,
                    createdAt: cleanData.createdAt || now,
                    lastLogin: now,
                    updatedAt: now,
                    fcmToken: sessionFcmToken || cleanData.fcmToken || null,
                    credits: cleanData.credits || { free: 2, paid: 0, total: 2 },
                    dailyReward: cleanData.dailyReward || { adsLimit: 5, adsUsed: 0, lastReset: now }
                };

                if (isExpired) {
                    restored.dailyReward = { adsLimit: 5, adsUsed: 0, lastReset: now };
                }

                tx.set(userRef, restored);
                tx.delete(archiveRef);
                return { status: 'restored' as const };
            }

            // PHASE 2: UPDATE
            if (userSnap.exists()) {
                const data = userSnap.data() as UserDocument;
                const lastReset = data.dailyReward?.lastReset;
                const isExpired = !lastReset || (now.toMillis() - lastReset.toMillis() > 24 * 60 * 60 * 1000);

                const updates: any = {
                    lastLogin: now,
                    updatedAt: now,
                };

                // Only update FCM if it changed from the stored version
                if (sessionFcmToken && data.fcmToken !== sessionFcmToken) {
                    updates.fcmToken = sessionFcmToken;
                }

                if (isExpired) {
                    updates.dailyReward = { adsLimit: 5, adsUsed: 0, lastReset: now };
                }

                tx.update(userRef, updates);
                return { status: 'updated' as const };
            }

            // PHASE 3: CREATE
            const fresh: UserDocument = {
                uid,
                email: user.email || '',
                displayName: user.displayName || 'Guest',
                photoURL: user.photoURL || null,
                isPaidUser: false,
                credits: { free: 2, paid: 0, total: 2 },
                dailyReward: { adsLimit: 5, adsUsed: 0, lastReset: now },
                createdAt: now,
                updatedAt: now,
                lastLogin: now,
                fcmToken: sessionFcmToken || undefined
            };

            tx.set(userRef, fresh);
            return { status: 'created' as const };
        });

        // Mark session as complete
        sessionSyncComplete = true;
        lastSyncUid = uid;
        return result;

    } catch (error) {
        handleError(error, { silent: true });
        return { status: 'updated' as const };
    }
}

// ─────────────────────────────────────────────
// Ad Reward Logic (+1 Credit)
// ─────────────────────────────────────────────

/**
 * grantAdCredits
 * PRODUCTION SAFE: Increments credits +1 AND tracks adsUsed in a transaction.
 * Includes rewardId idempotency to prevent double-claims.
 */
export async function grantAdCredits(uid: string, rewardId: string): Promise<UserCredits | null> {
    const db = getFirestore();
    const userRef = doc(db, 'users', uid);
    const claimRef = doc(db, 'users', uid, 'adRewardClaims', rewardId);
    
    try {
        return await runTransaction(db, async (tx) => {
            const [userSnap, claimSnap] = await Promise.all([
                tx.get(userRef),
                tx.get(claimRef)
            ]);

            if (!userSnap.exists()) return null;
            if (claimSnap.exists()) {
                console.log(`[grantAdCredits] Duplicate claim for reward: ${rewardId}`);
                return (userSnap.data() as UserDocument).credits;
            }

            const data = userSnap.data() as UserDocument;
            const reward = data.dailyReward || { adsUsed: 0, adsLimit: 5 };

            if (reward.adsUsed >= reward.adsLimit) {
                throw new Error('daily_ad_limit_reached');
            }

            const currentFree = data.credits?.free || 0;
            const currentPaid = data.credits?.paid || 0;
            const newFree = currentFree + 1;

            const newCredits: UserCredits = {
                free: newFree,
                paid: currentPaid,
                total: newFree + currentPaid
            };

            // Atomically update credits, daily count, and record the claim
            tx.update(userRef, {
                credits: newCredits,
                'dailyReward.adsUsed': increment(1),
                updatedAt: Timestamp.now()
            });

            tx.set(claimRef, {
                rewardId,
                claimedAt: Timestamp.now()
            });

            return newCredits;
        });
    } catch (error) {
        console.error('[grantAdCredits] Failed:', error);
        return null;
    }
}

// ─────────────────────────────────────────────
// Usage & Maintenance
// ─────────────────────────────────────────────

export async function deductCredits(uid: string, amount: number): Promise<UserCredits | null> {
    const db = getFirestore();
    const userRef = doc(db, 'users', uid);
    try {
        return await runTransaction(db, async (tx) => {
            const snap = await tx.get(userRef);
            if (!snap.exists()) return null;
            const data = snap.data() as UserDocument;
            const credits = data.credits || { free: 0, paid: 0, total: 0 };
            if (credits.total < amount) throw new Error('insufficient_credits');

            let free = Number(credits.free) || 0;
            let paid = Number(credits.paid) || 0;

            if (free >= amount) { free -= amount; } 
            else { 
                const remaining = amount - free;
                free = 0;
                paid -= remaining;
            }

            const newCredits: UserCredits = {
                free,
                paid,
                total: free + paid
            };

            tx.update(userRef, {
                credits: newCredits,
                updatedAt: Timestamp.now()
            });
            return newCredits;
        });
    } catch (error) {
        console.error('[deductCredits] Failed:', error);
        return null;
    }
}

export async function archiveAndDeleteUser(): Promise<void> {
    try {
        const functions = getFunctions();
        const deleteAccountFunc = httpsCallable(functions, 'deleteUserAccount');
        await deleteAccountFunc();
        
        // Reset session state on deletion
        sessionSyncComplete = false;
        sessionFcmToken = null;
    } catch (error) {
        console.error('[archiveAndDeleteUser] Failed:', error);
        throw error;
    }
}