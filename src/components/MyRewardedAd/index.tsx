import React, { useEffect, useState } from 'react';
import {
    Modal,
    Image,
    StyleSheet,
    TouchableOpacity,
    View,
    Text,
    Animated,
    Linking,
    Platform,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { adMobService } from '../../services/admob.service';

const CLOSE_ICON = require('../MyInterstitialAd/AdsImages/CloseIcon.png');

interface AdStructure {
    imagePath: ImageSourcePropType | null;
    appLink: string | null;
    title: string;
}

const PRE_LOADED_BANNERS: AdStructure[] = [
    {
        imagePath: null, // Simulate missing image to trigger fallback
        appLink: 'https://developers.google.com/admob',
        title: 'Google Test Ad',
    },
];

interface MyRewardedAdProps {
    modalVisible: boolean;
    onClose: () => void;
    onReward: () => void;
}

const MyRewardedAd: React.FC<MyRewardedAdProps> = ({
    modalVisible,
    onClose,
    onReward,
}) => {
    const [randomBanner, setRandomBanner] = useState<AdStructure | null>(null);
    const [fadeAnim] = useState(new Animated.Value(0));
    const [countdown, setCountdown] = useState(5); // 5 seconds reward countdown
    const [isRewarded, setIsRewarded] = useState(false);

    const [useNativeAd, setUseNativeAd] = useState(false);

    useEffect(() => {
        if (modalVisible) {
            // Check if native AdMob is ready
            if (adMobService.isLoaded()) {
                console.log('✅ [MyRewardedAd] Using Native AdMob Ad');
                setUseNativeAd(true);
                // Show native ad and handle callbacks
                adMobService.showRewardedAd(
                    () => {
                        setIsRewarded(true); // create logic sync 
                        onReward();
                    },
                    onClose // Close modal when ad closes
                );
                return;
            }

            // Fallback Logic
            console.log('⚠️ [MyRewardedAd] Native Ad not ready. Using Fallback UI.');
            setUseNativeAd(false);

            const banner = getRandomPreLoadedBanner(PRE_LOADED_BANNERS);
            setRandomBanner(banner);
            setCountdown(5);
            setIsRewarded(false);
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }).start();

            const timer = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        setIsRewarded(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        } else {
            fadeAnim.setValue(0);
            setUseNativeAd(false);
        }
    }, [modalVisible]);

    const onAdClosed = () => {
        if (isRewarded) {
            onReward();
        }
        onClose();
    };

    if (!modalVisible) return null;
    if (useNativeAd) return null; // Don't render custom UI if native is showing

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={onAdClosed}>
            <View style={styles.modalContainer}>
                {randomBanner && (
                    randomBanner.imagePath ? (
                        <Image
                            source={randomBanner.imagePath}
                            style={styles.backgroundImage}
                            blurRadius={10}
                        />
                    ) : (
                        <View style={[styles.backgroundImage, { backgroundColor: '#4285F4' }]} />
                    )
                )}
                <View style={styles.backgroundOverlay} />

                {isRewarded ? (
                    <TouchableOpacity style={styles.closeButton} onPress={onAdClosed}>
                        <Image source={CLOSE_ICON} style={styles.closeIcon} />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.countdownContainer}>
                        <Text style={styles.countdownText}>{countdown}s</Text>
                    </View>
                )}

                <View style={styles.rewardHeader}>
                    <Text style={styles.rewardTitle}>
                        {isRewarded ? 'Reward Unlocked!' : 'Watch to earn credits'}
                    </Text>
                </View>

                {randomBanner && (
                    <Animated.View style={[styles.adContainer, { opacity: fadeAnim }]}>
                        <TouchableOpacity
                            onPress={() => randomBanner.appLink && Linking.openURL(randomBanner.appLink)}
                            style={styles.adTouchableArea}>
                            {randomBanner.imagePath ? (
                                <Image
                                    source={randomBanner.imagePath}
                                    style={styles.adImage}
                                />
                            ) : (
                                <View style={[styles.adImage, { backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center' }]}>
                                    <View style={{ padding: 20, backgroundColor: '#F1F3F4', borderRadius: 10, alignItems: 'center' }}>
                                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#4285F4', marginBottom: 10 }}>Google</Text>
                                        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#5F6368' }}>Test Ad</Text>
                                        <Text style={{ fontSize: 14, color: '#80868B', marginTop: 10 }}>Nice job! This is a test ad.</Text>
                                    </View>
                                </View>
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        flex: 1,
        backgroundColor: 'black',
    },
    backgroundImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    backgroundOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    closeButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 30,
        right: 20,
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 25,
        zIndex: 1000,
    },
    closeIcon: {
        width: 20,
        height: 20,
        tintColor: 'white',
    },
    countdownContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : 30,
        right: 20,
        paddingHorizontal: 15,
        paddingVertical: 8,
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 20,
        zIndex: 1000,
    },
    countdownText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    rewardHeader: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 55 : 35,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 900,
    },
    rewardTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textShadowColor: 'black',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    adContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingTop: 80,
        paddingBottom: 40,
    },
    adTouchableArea: {
        width: '100%',
        height: '80%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    adImage: {
        width: '95%',
        height: '100%',
        resizeMode: 'contain',
        borderRadius: 15,
    },
});

export default MyRewardedAd;

function getRandomPreLoadedBanner(preLoadedBanners: any) {
    const randomIndex = Math.floor(Math.random() * preLoadedBanners.length);
    return preLoadedBanners[randomIndex];
}
