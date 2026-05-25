const { admin } = require('../config/firebase.config');
const { HttpsError } = require('firebase-functions/v2/https');

const db = admin.firestore();
const { FieldValue, Timestamp } = admin.firestore;

const DAILY_REWARD = 2;
const AD_REWARD = 1;
const MAX_ADS_PER_DAY = 5;
const STREAK_3_BONUS = 1;
const STREAK_7_BONUS = 5;

const toDayKey = (ts) => {
    const date = ts.toDate();
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
};

// createUserDocument and ensureUserProfile removed.
// User lifecycle is now handled exclusively by handleUserSignIn() in the mobile app (frontend).

const getOrCreateUserState = async (transaction, uid, email = null) => {
    const userRef = db.collection('users').doc(uid);
    const snap = await transaction.get(userRef);
    const now = Timestamp.now();

    if (!snap.exists) {
        // We no longer create users here. handleUserSignIn() in the frontend is the ONLY source of truth.
        throw new HttpsError('not-found', 'User profile not initialized. Please sign in first.');
    }

    return { userRef, data: snap.data() || {}, now, created: false };
};

/**
 * Callable: grantDailyReward
 * Idempotent daily reward + streak updates using server time only.
 */
exports.grantDailyReward = async (_data, context) => {
    if (!context.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Authentication required');
    }

    const uid = context.auth.uid;
    const email = context.auth.token?.email || null;

    try {
        return await db.runTransaction(async (transaction) => {
            const { userRef, data, now } = await getOrCreateUserState(transaction, uid, email);
            
            const credits = data.credits || {};
            let free = Number.isFinite(Number(credits.free)) ? Number(credits.free) : 0;
            const paid = Number.isFinite(Number(credits.paid)) ? Number(credits.paid) : 0;
            const lastLogin = data.lastLogin instanceof Timestamp ? data.lastLogin : null;
            const previousStreak = Number.isFinite(Number(data.loginStreak)) ? Number(data.loginStreak) : 0;

            const todayKey = toDayKey(now);
            const rewardAlreadyGivenToday = lastLogin && toDayKey(lastLogin) === todayKey;

            let loginStreak = previousStreak > 0 ? previousStreak : 1;
            if (lastLogin) {
                const lastLoginDay = toDayKey(lastLogin);
                if (lastLoginDay !== todayKey) {
                    const diffMs = now.toMillis() - lastLogin.toMillis();
                    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
                    loginStreak = diffDays === 1 ? previousStreak + 1 : 1;
                }
            } else {
                loginStreak = 1;
            }

            let streakBonusGranted = 0;
            let rewardGranted = false;

            if (!rewardAlreadyGivenToday) {
                rewardGranted = true;
                free += DAILY_REWARD;
                if (loginStreak === 3) streakBonusGranted = STREAK_3_BONUS;
                if (loginStreak === 7) streakBonusGranted = STREAK_7_BONUS;
                free += streakBonusGranted;
            }

            const updates = {
                'credits.free': free,
                'credits.total': free + paid,
                loginStreak,
                adsWatchedToday: lastLogin && toDayKey(lastLogin) === todayKey ? Math.max(0, Number(data.adsWatchedToday || 0)) : 0,
                lastLogin: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            };

            transaction.set(userRef, updates, { merge: true });

            return {
                success: true,
                rewardGranted,
                streakBonusGranted,
                loginStreak,
                credits: { free, paid, total: free + paid },
                adsWatchedToday: updates.adsWatchedToday,
            };
        });
    } catch (error) {
        console.error('grantDailyReward error:', error);
        throw new HttpsError('internal', 'Failed to grant daily reward');
    }
};

/**
 * Callable: grantAdReward
 * Gives +1 credits/ad and enforces max 5 ads/day.
 */
exports.grantAdReward = async (_data, context) => {
    if (!context.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Authentication required');
    }
    const uid = context.auth.uid;
    const email = context.auth.token?.email || null;

    try {
        return await db.runTransaction(async (transaction) => {
            const rewardId = String(_data?.rewardId || '').trim();
            if (!rewardId) {
                throw new HttpsError('invalid-argument', 'rewardId is required');
            }

            const { userRef, data, now } = await getOrCreateUserState(transaction, uid, email);
            const claimRef = userRef.collection('adRewardClaims').doc(rewardId);
            const claimSnap = await transaction.get(claimRef);

            if (claimSnap.exists) {
                const existingCredits = data.credits || {};
                const existingFree = Number.isFinite(Number(existingCredits.free)) ? Number(existingCredits.free) : 0;
                const existingPaid = Number.isFinite(Number(existingCredits.paid)) ? Number(existingCredits.paid) : 0;
                return {
                    success: true,
                    duplicate: true,
                    adsWatchedToday: Math.max(0, Number(data.adsWatchedToday || 0)),
                    maxAdsPerDay: MAX_ADS_PER_DAY,
                    credits: { free: existingFree, paid: existingPaid, total: existingFree + existingPaid },
                };
            }

            const lastLogin = data.lastLogin instanceof Timestamp ? data.lastLogin : null;
            const todayKey = toDayKey(now);
            const isSameDay = lastLogin && toDayKey(lastLogin) === todayKey;
            const currentAds = isSameDay ? Math.max(0, Number(data.adsWatchedToday || 0)) : 0;

            if (currentAds >= MAX_ADS_PER_DAY) {
                throw new HttpsError('resource-exhausted', 'Daily ad limit reached');
            }

            const adsWatchedToday = currentAds + 1;

            const updates = {
                'credits.free': FieldValue.increment(AD_REWARD),
                'credits.total': FieldValue.increment(AD_REWARD),
                adsWatchedToday,
                lastLogin: FieldValue.serverTimestamp(),
                updatedAt: FieldValue.serverTimestamp(),
            };

            transaction.update(userRef, updates);

            transaction.set(claimRef, {
                rewardId,
                createdAt: FieldValue.serverTimestamp(),
            });

            const credits = data.credits || {};
            const free = (Number.isFinite(Number(credits.free)) ? Number(credits.free) : 0) + AD_REWARD;
            const paid = Number.isFinite(Number(credits.paid)) ? Number(credits.paid) : 0;

            return {
                success: true,
                duplicate: false,
                adsWatchedToday,
                maxAdsPerDay: MAX_ADS_PER_DAY,
                credits: { free, paid, total: free + paid },
            };
        });
    } catch (error) {
        if (error instanceof HttpsError) throw error;
        console.error('grantAdReward error:', error);
        throw new HttpsError('internal', 'Failed to grant ad reward');
    }
};

/**
 * Callable: useCredit
 * Deducts 1 credit atomically if available.
 */
exports.useCredit = async (_data, context) => {
    if (!context.auth?.uid) {
        throw new HttpsError('unauthenticated', 'Authentication required');
    }
    const uid = context.auth.uid;

    try {
        return await db.runTransaction(async (transaction) => {
            const userRef = db.collection('users').doc(uid);
            const snap = await transaction.get(userRef);
            if (!snap.exists) {
                throw new HttpsError('failed-precondition', 'User profile missing');
            }

            const data = snap.data() || {};
            const credits = data.credits || {};
            let free = Number.isFinite(Number(credits.free)) ? Number(credits.free) : 0;
            let paid = Number.isFinite(Number(credits.paid)) ? Number(credits.paid) : 0;
            const total = free + paid;

            if (total <= 0) {
                throw new HttpsError('failed-precondition', 'Insufficient credits');
            }

            if (free > 0) free -= 1;
            else paid -= 1;

            transaction.update(userRef, {
                'credits.free': free,
                'credits.paid': paid,
                'credits.total': free + paid,
                updatedAt: FieldValue.serverTimestamp(),
            });

            return {
                success: true,
                credits: { free, paid, total: free + paid },
            };
        });
    } catch (error) {
        if (error instanceof HttpsError) throw error;
        console.error('useCredit error:', error);
        throw new HttpsError('internal', 'Failed to deduct credit');
    }
};

/**
 * Firestore Trigger: Sync User Credits
 */
exports.syncUserCredits = async (change, context) => {
    const after = change.after;
    if (!after.exists) return null;

    const data = after.data();
    const uid = context.params.userId;
    const credits = data.credits || {};

    const free = Number(credits.free);
    const paid = Number(credits.paid);

    const safeFree = Number.isFinite(free) ? free : 0;
    const safePaid = Number.isFinite(paid) ? paid : 0;
    const calculatedTotal = safeFree + safePaid;
    const currentTotal = Number(credits.total);
    const safeCurrentTotal = Number.isFinite(currentTotal) ? currentTotal : 0;

    if (safeCurrentTotal === calculatedTotal) {
        return null;
    }

    console.log(`[Credits Sync] Updating UID=${uid} total → ${calculatedTotal}`);

    return after.ref.update({
        'credits.total': calculatedTotal,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
};

/**
 * Callable: deleteUserAccount
 * Secure transaction-based deletion: Move to hash + Delete Auth.
 */
exports.deleteUserAccount = async (data, request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'Authentication required');
    }

    const uid = request.auth.uid;
    console.log(`[deleteUserAccount] Initiating secure transaction-based deletion for UID: ${uid}`);

    try {
        // 1. Transactional Firestore Move
        await db.runTransaction(async (transaction) => {
            const userRef = db.collection('users').doc(uid);
            const hashRef = db.collection('hash').doc(uid);
            
            const userSnap = await transaction.get(userRef);
            if (!userSnap.exists) {
                console.warn(`[deleteUserAccount] User ${uid} profile not found in Firestore.`);
                return;
            }

            const userData = userSnap.data();

            // Archive to hash
            transaction.set(hashRef, {
                ...userData,
                updatedAt: FieldValue.serverTimestamp(),
            });

            // Delete original from users
            transaction.delete(userRef);
        });

        // 2. Auth Record Deletion
        await admin.auth().deleteUser(uid);
        console.log(`[deleteUserAccount] Secure deletion flow completed for UID: ${uid}`);

        return { success: true };
    } catch (error) {
        console.error(`[deleteUserAccount] Failure for UID: ${uid}`, error);
        throw new HttpsError('internal', 'Failed to securely delete account.');
    }
};