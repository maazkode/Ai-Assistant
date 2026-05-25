import React, { useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { useTheme } from '../../context/ThemeContext';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale, scale } from '../../utils/responsive';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type ModalVariant = 'error' | 'success' | 'info' | 'warning';

export interface ErrorModalProps {
    visible: boolean;
    type: ModalVariant;
    title: string;
    message: string;
    /** Label for the primary OK/Success button. Defaults to "Got it". */
    okLabel?: string;
    /** Label for the secondary retry/action button. Defaults to "Try Again". */
    retryLabel?: string;
    /** When provided, this becomes the primary action button. */
    onRetry?: () => void;
    /** Called when the user taps Dismiss / OK or the backdrop. */
    onDismiss: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Per-variant config
// ─────────────────────────────────────────────────────────────────────────────

interface VariantConfig {
    icon: string;
    bubbleBg: string;
    bubbleBgDark: string;
    accent: string;
    accentDark: string;
}

const VARIANT_CONFIG: Record<ModalVariant, VariantConfig> = {
    error: {
        icon: 'circle-exclamation',
        bubbleBg: '#FFF1F2',
        bubbleBgDark: '#450A0A',
        accent: '#EF4444',
        accentDark: '#F87171',
    },
    success: {
        icon: 'circle-check',
        bubbleBg: '#F0FDF4',
        bubbleBgDark: '#052E16',
        accent: '#22C55E',
        accentDark: '#4ADE80',
    },
    info: {
        icon: 'circle-info',
        bubbleBg: '#EFF6FF',
        bubbleBgDark: '#0C1A3A',
        accent: '#3B82F6',
        accentDark: '#60A5FA',
    },
    warning: {
        icon: 'triangle-exclamation',
        bubbleBg: '#FFFBEB',
        bubbleBgDark: '#2D1500',
        accent: '#F59E0B',
        accentDark: '#FBBF24',
    },
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH - moderateScale(48), moderateScale(340));

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ErrorModal.tsx
 *
 * Premium, theme-aware modal for error / success / info / warning messages.
 * Matches the requested screenshot design.
 */
const ErrorModal: React.FC<ErrorModalProps> = ({
    visible,
    type,
    title,
    message,
    okLabel = 'Got it',
    retryLabel = 'Try Again',
    onRetry,
    onDismiss,
}) => {
    const { isDark, colors: themeColors } = useTheme();

    // Check for specific "Connection" error to show wifi-slash icon
    const isConnectionError = type === 'error' && (
        title.toLowerCase().includes('connection') ||
        title.toLowerCase().includes('internet') ||
        message.toLowerCase().includes('network')
    );

    const cfg = VARIANT_CONFIG[type];
    const accent = isDark ? cfg.accentDark : cfg.accent;
    const bubbleBg = isDark ? cfg.bubbleBgDark : cfg.bubbleBg;
    const currentIcon = isConnectionError ? 'wifi-slash' : cfg.icon;

    // ── Animation refs ────────────────────────────────────────
    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const cardScale = useRef(new Animated.Value(0.85)).current;
    const cardOpacity = useRef(new Animated.Value(0)).current;
    const cardTranslateY = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(backdropOpacity, {
                toValue: 1,
                duration: 250,
                useNativeDriver: true,
            }).start();

            Animated.parallel([
                Animated.spring(cardScale, {
                    toValue: 1,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.timing(cardOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(cardTranslateY, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(backdropOpacity, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(cardOpacity, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(cardScale, {
                    toValue: 0.9,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const handleRetryPress = () => {
        onDismiss();
        setTimeout(() => onRetry?.(), 300);
    };

    const BUBBLE_SIZE = moderateScale(90);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onDismiss}
        >
            <TouchableWithoutFeedback onPress={onDismiss}>
                <Animated.View
                    style={[
                        styles.backdrop,
                        {
                            opacity: backdropOpacity,
                            backgroundColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(15, 23, 42, 0.4)',
                        },
                    ]}
                />
            </TouchableWithoutFeedback>

            <View style={styles.centerContainer}>
                <Animated.View
                    style={[
                        styles.card,
                        {
                            width: CARD_WIDTH,
                            backgroundColor: isDark ? themeColors.background.secondary : '#FFFFFF',
                            opacity: cardOpacity,
                            transform: [
                                { scale: cardScale },
                                { translateY: cardTranslateY }
                            ]
                        }
                    ]}
                >
                    {/* Top Handle Decor */}
                    <View style={[styles.handle, { backgroundColor: isDark ? themeColors.border.medium : '#E2E8F0' }]} />

                    {/* Icon Bubble */}
                    <View style={[styles.bubbleContainer, { backgroundColor: bubbleBg, width: BUBBLE_SIZE, height: BUBBLE_SIZE, borderRadius: BUBBLE_SIZE / 2 }]}>
                        <FontAwesome
                            name={currentIcon}
                            size={moderateScale(32)}
                            color={accent}
                        />
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        <Text style={[styles.title, { color: themeColors.text.primary }]}>
                            {title}
                        </Text>
                        <Text style={[styles.message, { color: themeColors.text.secondary }]}>
                            {message}
                        </Text>
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttonContainer}>
                        {onRetry ? (
                            <>
                                <TouchableOpacity
                                    style={[styles.primaryButton, { backgroundColor: themeColors.primary }]}
                                    activeOpacity={0.8}
                                    onPress={handleRetryPress}
                                >
                                    <View style={styles.buttonLabelWrapper}>
                                        <FontAwesome name="rotate" size={moderateScale(14)} color="#FFF" style={{ marginRight: spacing.xs }} />
                                        <Text style={styles.primaryButtonText}>{retryLabel}</Text>
                                    </View>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.secondaryButton, { backgroundColor: isDark ? themeColors.background.tertiary : '#F1F5F9' }]}
                                    activeOpacity={0.7}
                                    onPress={onDismiss}
                                >
                                    <Text style={[styles.secondaryButtonText, { color: themeColors.text.primary }]}>
                                        Dismiss
                                    </Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <TouchableOpacity
                                style={[styles.primaryButton, { backgroundColor: accent }]}
                                activeOpacity={0.8}
                                onPress={onDismiss}
                            >
                                <Text style={styles.primaryButtonText}>{okLabel}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
    },
    card: {
        borderRadius: moderateScale(28),
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.sm,
        paddingBottom: spacing.xl,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    handle: {
        width: moderateScale(40),
        height: moderateScale(4),
        borderRadius: 2,
        marginBottom: spacing.xl,
        marginTop: spacing.xs,
    },
    bubbleContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    content: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.fontSize.xl,
        fontFamily: typography.fontFamily.bold,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    message: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
        lineHeight: 22,
    },
    buttonContainer: {
        width: '100%',
        gap: spacing.md,
    },
    primaryButton: {
        width: '100%',
        height: moderateScale(52),
        borderRadius: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.bold,
        fontWeight: 'bold',
    },
    buttonLabelWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    secondaryButton: {
        width: '100%',
        height: moderateScale(52),
        borderRadius: moderateScale(14),
        justifyContent: 'center',
        alignItems: 'center',
    },
    secondaryButtonText: {
        fontSize: typography.fontSize.base,
        fontFamily: typography.fontFamily.semiBold,
        fontWeight: '600',
    },
});

export default ErrorModal;
