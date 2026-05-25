import React from 'react';
import MyInterstitialAd from './MyInterstitialAd';
import MyRewardedAd from './MyRewardedAd';
import { useAds } from '../context/AdContext';
import { showSuccessModal, handleError } from '../utils/errorHandler';
import { getAuth } from '@react-native-firebase/auth';
import { grantAdCredits } from '../services/firebaseUserHandler';

const AdOverlay: React.FC = () => {
    const {
        showInterstitial,
        setShowInterstitial,
        showRewarded,
        setShowRewarded,
        grantReward,
        isPaidUser,
    } = useAds();

    if (isPaidUser) return null;

    const [rewardStatus, setRewardStatus] = React.useState<'none' | 'success' | 'error' | 'duplicate'>('none');
    const [rewardError, setRewardError] = React.useState<string | null>(null);
    const [isGrantingReward, setIsGrantingReward] = React.useState(false);
    const rewardIdRef = React.useRef<string | null>(null);

    // Reset state when sequence starts (rewarded ad opens)
    React.useEffect(() => {
        if (showRewarded) {
            console.log('🎬 [AdFlow] Starting Ad Sequence: Video Ad (Rewarded) -> Image Ad (Interstitial)');
            setRewardStatus('none');
            setRewardError(null);
            setIsGrantingReward(false);
            rewardIdRef.current = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        }
    }, [showRewarded]);

    const onVideoAdClosed = () => {
        console.log('✅ [AdFlow] Video Ad Closed. Moving to Image Ad.');
        setShowRewarded(false);
        // Requirement: Show Image Interstitial immediately after Video
        setTimeout(() => setShowInterstitial(true), 150);
    };

    const onRewardTriggered = async () => {
        console.log('💰 [AdFlow] Video Ad Completed. Reward Pending.');

        if (!isGrantingReward) {
            setIsGrantingReward(true);
            try {
                const rewardId = rewardIdRef.current || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
                // Call grantReward but do NOT show modal yet
                const auth = getAuth();
                const user = auth.currentUser;
                if (!user) throw new Error('User not authenticated');

                const result = await grantAdCredits(user.uid, rewardId, { silent: true });
                if (result) {
                    setRewardStatus('success');
                } else {
                    setRewardStatus('error');
                    setRewardError('Failed to grant reward. Please try again later.');
                }
            } catch (error: any) {
                console.log('❌ [AdFlow] Failed to grant reward:', error);
                setRewardStatus('error');
                setRewardError(error.message || 'An unexpected error occurred during reward processing.');
            } finally {
                setIsGrantingReward(false);
            }
        }
    };

    const onInterstitialClose = async () => {
        console.log('✅ [AdFlow] Image Ad Closed. Sequence Complete.');
        setShowInterstitial(false);

        // Show feedback after ALL ads are watched
        setTimeout(() => {
            if (rewardStatus === 'success') {
                showSuccessModal('Reward Earned', 'You have received 1 free credit!');
            } else if (rewardStatus === 'error') {
                // If it's a specific error handled by grantAdCredits, it might have already shown a modal.
                // But we show a fallback here just in case.
                if (rewardError) {
                    handleError(new Error(rewardError), { title: 'Reward Error' });
                }
            }
            
            // Clean up
            setRewardStatus('none');
            setRewardError(null);
            rewardIdRef.current = null;
        }, 300);
    };

    return (
        <>
            {/* First: Video / Rewarded Ad */}
            <MyRewardedAd
                modalVisible={showRewarded}
                onClose={onVideoAdClosed}
                onReward={onRewardTriggered}
            />

            {/* Second: Image / Interstitial Ad */}
            <MyInterstitialAd
                modalVisible={showInterstitial}
                onClose={onInterstitialClose}
            />
        </>
    );
};

export default AdOverlay;
