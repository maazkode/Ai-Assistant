import { useState, useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { getFirestore, doc, getDoc, onSnapshot } from '@react-native-firebase/firestore';
import { Message } from '../types/chat';
import { MAX_USER_PROMPTS, CHAT_LIMIT_MESSAGE } from '../utils/chatLimit';
import { deductCredits } from '../services/firebaseUserHandler';
import { useAds } from '../context/AdContext';
import { handleError } from '../utils/errorHandler';
import { checkInternetConnection } from '../utils/networkUtils';
import { databaseService } from '../services/database.service';

const MAX_REQUESTS_PER_MINUTE = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

const cacheKeys = (uid: string) => ({
    lastCheck: `lastCreditCheck_${uid}`,
    credits: `cachedCredits_${uid}`,
    isPaid: `cachedIsPaid_${uid}`,
    isSubscription: `cachedIsSubscription_${uid}`,
    adsWatched: `cachedAdsWatched_${uid}`,
});

type CreditState = {
    total: number;
    isPaid: boolean;
    isSub: boolean;
    ads: number;
};

const getCreditStateFromData = (data: any): CreditState => {
    const credits = data?.credits || { free: 0, paid: 0, total: 0 };
    const isPremium = data?.isPaidUser === true || (credits.paid > 0);
    const dailyReward = data?.dailyReward || { adsUsed: 0 };

    return {
        total: Number(credits.free || 0) + Number(credits.paid || 0),
        isPaid: isPremium,
        isSub: isPremium,
        ads: dailyReward.adsUsed ?? 0,
    };
};

export const useChatLimit = () => {
    const navigation = useNavigation<any>();
    const [isLimitModalVisible, setLimitModalVisible] = useState(false);
    const [userCredits, setUserCredits] = useState<number>(0);
    const [isPaidUser, setIsPaidUser] = useState<boolean>(false);
    const [isSubscription, setIsSubscription] = useState<boolean>(false);
    const [requestTimestamps, setRequestTimestamps] = useState<number[]>([]);
    const [adsWatchedToday, setAdsWatchedToday] = useState<number>(0);

    const { inputCount, resetInputCount, incrementInputCount } = useAds();
    const firestoreUnsubRef = useRef<(() => void) | null>(null);

    const readCache = async (uid: string) => {
        const keys = cacheKeys(uid);
        const [lastCheck, credits, isPaid, isSub, ads] = await Promise.all([
            databaseService.getSetting(keys.lastCheck),
            databaseService.getSetting(keys.credits),
            databaseService.getSetting(keys.isPaid),
            databaseService.getSetting(keys.isSubscription),
            databaseService.getSetting(keys.adsWatched),
        ]);

        return { lastCheck, credits, isPaid, isSub, ads };
    };

    const writeCache = async (uid: string, data: CreditState) => {
        const keys = cacheKeys(uid);
        await Promise.all([
            databaseService.setSetting(keys.lastCheck, Date.now().toString()),
            databaseService.setSetting(keys.credits, data.total.toString()),
            databaseService.setSetting(keys.isPaid, data.isPaid ? '1' : '0'),
            databaseService.setSetting(keys.isSubscription, data.isSub ? '1' : '0'),
            databaseService.setSetting(keys.adsWatched, data.ads.toString()),
        ]);
    };

    const applyCreditState = async (uid: string, data: CreditState) => {
        setUserCredits(data.total);
        setIsPaidUser(data.isPaid);
        setIsSubscription(data.isSub);
        setAdsWatchedToday(data.ads);
        await writeCache(uid, data);
    };

    const syncFromFirestore = async (uid: string) => {
        console.log('[useChatLimit] Fetching latest credits from Firestore...');
        try {
            const db = getFirestore();
            const userRef = doc(db, 'users', uid);
            const snapshot = await getDoc(userRef);

            if (!snapshot.exists()) {
                await applyCreditState(uid, {
                    total: 0,
                    isPaid: false,
                    isSub: false,
                    ads: 0,
                });
                return;
            }

            await applyCreditState(uid, getCreditStateFromData(snapshot.data()));
        } catch (error) {
            handleError(error, { silent: true });
        }
    };

    const forceSync = async (): Promise<void> => {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) {
            console.warn('[useChatLimit] forceSync called but no user is logged in.');
            return;
        }

        console.log('[useChatLimit] Force sync triggered.');
        await syncFromFirestore(user.uid);
    };

    useEffect(() => {
        const auth = getAuth();

        const initializeCredits = async (uid: string) => {
            try {
                const cached = await readCache(uid);
                if (cached.credits !== null) {
                    setUserCredits(parseInt(cached.credits, 10) || 0);
                    setIsPaidUser(cached.isPaid === '1');
                    setIsSubscription(cached.isSub === '1');
                    setAdsWatchedToday(parseInt(cached.ads ?? '0', 10) || 0);
                }

                await syncFromFirestore(uid);

                const db = getFirestore();
                const userRef = doc(db, 'users', uid);
                firestoreUnsubRef.current = onSnapshot(
                    userRef,
                    async (snapshot) => {
                        if (!snapshot.exists()) {
                            await applyCreditState(uid, {
                                total: 0,
                                isPaid: false,
                                isSub: false,
                                ads: 0,
                            });
                            return;
                        }

                        await applyCreditState(uid, getCreditStateFromData(snapshot.data()));
                    },
                    error => {
                        handleError(error, { silent: true });
                    }
                );
            } catch (error) {
                console.error('[useChatLimit] Credit initialization failed:', error);
            }
        };

        const unsubscribeAuth = onAuthStateChanged(auth, user => {
            if (firestoreUnsubRef.current) {
                firestoreUnsubRef.current();
                firestoreUnsubRef.current = null;
            }

            if (!user) {
                setUserCredits(0);
                setAdsWatchedToday(0);
                setIsPaidUser(false);
                setIsSubscription(false);
                return;
            }

            initializeCredits(user.uid);
        });

        return () => {
            unsubscribeAuth();
            if (firestoreUnsubRef.current) {
                firestoreUnsubRef.current();
                firestoreUnsubRef.current = null;
            }
        };
    }, []);

    const getUserMessageCount = (messages: Message[]): number =>
        messages.filter(m => m.isUser).length;

    const isLimitReached = (_messages: Message[]): boolean =>
        userCredits <= 0;

    const useCredit = async (): Promise<boolean> => {
        const isOnline = await checkInternetConnection();
        if (!isOnline) {
            handleError(new Error('no internet'), {
                title: 'No Internet Connection',
                message: "We couldn't reach our servers. Please check your network settings and try again.",
            });
            return false;
        }

        if (userCredits <= 0) {
            handleError(new Error('insufficient credits'), {
                title: 'Insufficient Credits',
                message: 'You have run out of credits. Please watch an ad or upgrade.',
            });
            return false;
        }

        const now = Date.now();
        const recentRequests = requestTimestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
        if (recentRequests.length >= MAX_REQUESTS_PER_MINUTE) {
            handleError(new Error('rate limit reached'), {
                title: 'Too Many Requests',
                message: 'Please wait a moment before sending more messages.',
            });
            return false;
        }

        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) {
            return false;
        }

        const newCredits = await deductCredits(user.uid, 1);
        if (!newCredits) {
            await syncFromFirestore(user.uid);
            return false;
        }

        setRequestTimestamps([...recentRequests, now]);
        await applyCreditState(user.uid, {
            total: newCredits.total,
            isPaid: newCredits.paid > 0,
            isSub: newCredits.paid > 0,
            ads: adsWatchedToday,
        });
        return true;
    };

    const hasLimitMessage = (messages: Message[]): boolean =>
        messages.some(m => !m.isUser && m.text === CHAT_LIMIT_MESSAGE);

    const showLimitAlert = () => setLimitModalVisible(true);

    const handleNewChat = (routeName: string) => {
        setLimitModalVisible(false);
        resetInputCount();
        try {
            navigation.replace(routeName);
        } catch {
            navigation.replace('Home');
        }
    };

    const hasReachedDailyAdLimit = adsWatchedToday >= 5;

    return {
        MAX_USER_PROMPTS,
        CHAT_LIMIT_MESSAGE,
        getUserMessageCount,
        isLimitReached,
        useCredit,
        hasLimitMessage,
        isLimitModalVisible,
        setLimitModalVisible,
        showLimitAlert,
        inputCount,
        incrementInputCount,
        handleNewChat,
        userCredits,
        isPaidUser,
        hasReachedDailyAdLimit,
        adsWatchedToday,
        maxAdsPerDay: 5,
        isSubscription,
        forceSync,
    };
};

export default useChatLimit;
