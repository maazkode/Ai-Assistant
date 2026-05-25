import React from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Dimensions,
    Animated,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ChatLimitModalProps {
    isVisible: boolean;
    onClose: () => void;
    onNewChat: () => void;
    onWatchAd: () => void;
    onSubscribe: () => void;
    hasReachedDailyAdLimit?: boolean;
    adsWatchedToday?: number;
    maxAdsPerDay?: number;
    canWatchAd?: boolean;
    showUpgrade?: boolean;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const ChatLimitModal: React.FC<ChatLimitModalProps> = ({
    isVisible,
    onClose,
    onNewChat,
    onWatchAd,
    onSubscribe,
    hasReachedDailyAdLimit = false,
    adsWatchedToday = 0,
    maxAdsPerDay = 5,
    canWatchAd = true,
    showUpgrade = true
}) => {
    const insets = useSafeAreaInsets();
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <Modal
            visible={isVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <View style={[styles.container, { paddingBottom: insets.bottom + spacing.lg }]}>
                            {/* Handle bar */}
                            <View style={styles.handle} />

                            <View style={styles.content}>
                                <View style={styles.iconContainer}>
                                    <FontAwesome name="crown" size={moderateScale(40)} color={themeColors.warning} />
                                </View>

                                <Text style={styles.title}>Unlock Unlimited Chat</Text>
                                <Text style={styles.message}>
                                    {hasReachedDailyAdLimit
                                        ? 'You have reached your daily ad limit. Please upgrade to continue chatting or wait until tomorrow.'
                                        : 'You have run out of credits. Please watch an ad or upgrade to continue chatting.'
                                    }
                                </Text>

                                {showUpgrade && (
                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: '#6366F1' }]}
                                        onPress={() => {
                                            onClose();
                                            onSubscribe();
                                        }}
                                        activeOpacity={0.8}
                                    >
                                        <FontAwesome name="crown" size={moderateScale(14)} color="#FFF" style={{ marginRight: 10 }} />
                                        <Text style={styles.actionButtonText}>Upgrade to Premium</Text>
                                    </TouchableOpacity>
                                )}

                                {!hasReachedDailyAdLimit && canWatchAd && (
                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: '#FBBF24' }]}
                                        onPress={() => {
                                            onClose();
                                            onWatchAd();
                                        }}
                                        activeOpacity={0.8}
                                    >
                                        <FontAwesome name="play" size={moderateScale(14)} color="#000" style={{ marginRight: 10 }} />
                                        <Text style={[styles.actionButtonText, { color: '#000' }]}>Watch Ad to Continue</Text>
                                    </TouchableOpacity>
                                )}

                                {canWatchAd && (
                                    <Text style={styles.adCounterText}>
                                        Ads watched: {adsWatchedToday} / {maxAdsPerDay}
                                    </Text>
                                )}

                                {hasReachedDailyAdLimit && (
                                    <View style={styles.tomorrowNotice}>
                                        <FontAwesome name="clock" size={moderateScale(12)} color={themeColors.text.tertiary} style={{ marginRight: 6 }} />
                                        <Text style={styles.tomorrowNoticeText}>
                                            You will get the free credits again tomorrow
                                        </Text>
                                    </View>
                                )}

                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={onClose}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.cancelButtonText}>Maybe Later</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: themeColors.background.primary,
        borderTopLeftRadius: moderateScale(24),
        borderTopRightRadius: moderateScale(24),
        paddingTop: spacing.sm,
        paddingHorizontal: spacing.xl,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
    },
    handle: {
        width: moderateScale(40),
        height: moderateScale(4),
        backgroundColor: themeColors.border.medium,
        borderRadius: moderateScale(2),
        alignSelf: 'center',
        marginBottom: spacing.md,
    },
    content: {
        alignItems: 'center',
        paddingVertical: spacing.md,
    },
    iconContainer: {
        width: moderateScale(70),
        height: moderateScale(70),
        borderRadius: moderateScale(35),
        backgroundColor: themeColors.isDark ? 'rgba(255, 183, 0, 0.1)' : '#FFFBEB',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.md,
    },
    title: {
        fontSize: moderateScale(20),
        fontFamily: typography.fontFamily.bold,
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
    },
    message: {
        fontSize: moderateScale(15),
        fontFamily: typography.fontFamily.regular,
        color: themeColors.text.secondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        lineHeight: moderateScale(22),
    },
    actionButton: {
        width: '100%',
        paddingVertical: spacing.md,
        borderRadius: moderateScale(12),
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: spacing.sm,
    },
    actionButtonText: {
        color: themeColors.white,
        fontSize: moderateScale(15),
        fontFamily: typography.fontFamily.bold,
    },
    cancelButton: {
        width: '100%',
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: themeColors.text.tertiary,
        fontSize: moderateScale(14),
        fontFamily: typography.fontFamily.medium,
    },
    adCounterText: {
        marginTop: spacing.xs,
        marginBottom: spacing.sm,
        color: themeColors.text.secondary,
        fontSize: moderateScale(13),
        fontFamily: typography.fontFamily.medium,
    },
    tomorrowNotice: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xs,
        marginBottom: spacing.md,
        backgroundColor: themeColors.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: moderateScale(8),
    },
    tomorrowNoticeText: {
        color: themeColors.text.tertiary,
        fontSize: moderateScale(12),
        fontFamily: typography.fontFamily.medium,
    },
});

export default ChatLimitModal;
