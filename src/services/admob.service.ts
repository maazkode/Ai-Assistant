import {
    RewardedAd,
    RewardedAdEventType,
    TestIds,
    MobileAds,
    AdEventType,
} from 'react-native-google-mobile-ads';
import { handleError } from '../utils/errorHandler';

const ADMOB_REWARDED_UNIT_ID = TestIds.REWARDED; // ca-app-pub-3940256099942544/5224354917

class AdMobService {
    private rewardedAd: RewardedAd | null = null;
    private _isLoaded = false;
    private _rewardEarned = false;

    constructor() {
        this.initialize();
    }

    async initialize() {
        try {
            await MobileAds().initialize();

            // Set Test Device (Emulator) - You should add real device IDs here for physical devices
            await MobileAds().setRequestConfiguration({
                testDeviceIdentifiers: ['EMULATOR'],
            });

            console.log('✅ [AdMob] SDK Initialized');
            this.loadRewardedAd();
        } catch (error) {
            handleError(error, { silent: true });
        }
    }

    loadRewardedAd() {
        if (this._isLoaded || this.rewardedAd) {
            // Clean up existing if loading again (optional logic)
            // For now, if loaded, do nothing
            if (this._isLoaded) return;
        }

        console.log('🔄 [AdMob] Loading Rewarded Ad...');
        // Create a new instance
        this.rewardedAd = RewardedAd.createForAdRequest(ADMOB_REWARDED_UNIT_ID, {
            requestNonPersonalizedAdsOnly: true,
        });

        this.rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
            console.log('✅ [AdMob] Rewarded Ad Loaded & Ready');
            this._isLoaded = true;
        });

        this.rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
            console.log('💰 [AdMob] User Earned Reward:', reward);
            this._rewardEarned = true;
        });

        // Handle loading errors
        this.rewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
            handleError(error, { silent: true });
            this._isLoaded = false;
            this.rewardedAd = null;
            // Retry after delay?
        });

        this.rewardedAd.load();
    }

    isLoaded() {
        return this._isLoaded;
    }

    showRewardedAd(onReward: () => void, onClose: () => void) {
        if (!this._isLoaded || !this.rewardedAd) {
            console.log('⚠️ [AdMob] Ad not ready. Fallbacking...');
            onClose();
            // Trigger reload for next time
            this.loadRewardedAd();
            return;
        }

        console.log('🎬 [AdMob] Showing Rewarded Ad');
        this._rewardEarned = false;

        // One-time listener for close
        const unsubscribeClosed = this.rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
            console.log('❌ [AdMob] Ad Closed');
            if (this._rewardEarned) {
                onReward();
            }
            onClose();

            // Cleanup and reload
            this._isLoaded = false;
            this.rewardedAd = null;
            unsubscribeClosed(); // Unsubscribe self
            this.loadRewardedAd(); // Preload next one
        });

        try {
            this.rewardedAd.show();
        } catch (e) {
            handleError(e, { silent: true });
            onClose();
        }
    }
}

export const adMobService = new AdMobService();
