import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import LinearGradient from 'react-native-linear-gradient';
import { typography, spacing, borderRadius } from '../theme';
import { moderateScale, scaleFont } from '../utils/responsive';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { useTheme } from '../context/ThemeContext';
import { PremiumPaywallScreenProps } from '../navigation/types';
import { ROUTES } from '../navigation/routes';

const PremiumPaywallScreen: React.FC<PremiumPaywallScreenProps> = ({ navigation, route }) => {
    const { fromOnboarding } = route.params || {};
    const { colors: themeColors, isDark } = useTheme();
    const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');

    const benefits = [
        'Unlimited blood requests',
        'Priority donor matching',
        'Advanced analytics',
        'No ads',
    ];

    const handleSubscribe = () => {
        console.log(`Subscribing to ${selectedPlan} plan...`);
        // Implement subscription logic here
    };

    const handleClose = () => {
        if (fromOnboarding) {
            navigation.replace(ROUTES.HOME);
        } else {
            navigation.goBack();
        }
    };

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: themeColors.background.primary }]}
            edges={SAFE_AREA_EDGES.FULL}
        >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Close Button */}
            <View style={styles.topBar}>
                <TouchableOpacity
                    style={[styles.closeButton, { backgroundColor: isDark ? themeColors.background.secondary : '#F3F4F6' }]}
                    onPress={handleClose}
                    activeOpacity={0.7}
                >
                    <FontAwesome name="xmark" size={moderateScale(18)} color={themeColors.text.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: themeColors.text.primary }]}>Go Premium</Text>
                    <Text style={[styles.subtitle, { color: themeColors.text.secondary }]}>
                        Support the community and save more lives
                    </Text>
                </View>

                {/* Plan Options */}
                <View style={styles.plansContainer}>
                    {/* Monthly Plan */}
                    <TouchableOpacity
                        style={[
                            styles.planCard,
                            {
                                backgroundColor: isDark ? themeColors.background.secondary : themeColors.background.primary,
                                borderColor: selectedPlan === 'monthly' ? themeColors.primary : themeColors.border.light,
                                borderWidth: selectedPlan === 'monthly' ? 2 : 1,
                            }
                        ]}
                        onPress={() => setSelectedPlan('monthly')}
                        activeOpacity={0.9}
                    >
                        <View style={styles.planInfo}>
                            <Text style={[styles.planLabel, { color: themeColors.text.primary }]}>Monthly Plan</Text>
                            <View style={styles.priceRow}>
                                <Text style={[styles.priceText, { color: themeColors.primaryDark }]}>$4.99</Text>
                                <Text style={[styles.periodText, { color: themeColors.text.secondary }]}> /mo</Text>
                            </View>
                        </View>
                    </TouchableOpacity>

                    {/* Annual Plan */}
                    <TouchableOpacity
                        style={[
                            styles.planCard,
                            {
                                backgroundColor: isDark ? themeColors.background.secondary : themeColors.background.primary,
                                borderColor: selectedPlan === 'annual' ? themeColors.primaryDark : themeColors.border.light,
                                borderWidth: selectedPlan === 'annual' ? 2 : 1,
                            }
                        ]}
                        onPress={() => setSelectedPlan('annual')}
                        activeOpacity={0.9}
                    >
                        {/* Save Badge */}
                        <View style={styles.saveBadgeContainer}>
                            <View style={[styles.saveBadge, { backgroundColor: themeColors.primaryDark }]}>
                                <Text style={styles.saveBadgeText}>Save 33%</Text>
                            </View>
                        </View>

                        <View style={styles.planInfo}>
                            <Text style={[styles.planLabel, { color: themeColors.text.primary }]}>Annual Plan</Text>
                            <View style={styles.priceRow}>
                                <Text style={[styles.priceText, { color: themeColors.primaryDark }]}>$39.99</Text>
                                <Text style={[styles.periodText, { color: themeColors.text.secondary }]}> /yr</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Benefits List */}
                <View style={styles.benefitsContainer}>
                    {benefits.map((benefit, index) => (
                        <View key={index} style={styles.benefitItem}>
                            <View style={[styles.checkContainer, { backgroundColor: isDark ? themeColors.background.tertiary : '#EEF2FF' }]}>
                                <FontAwesome name="check" size={moderateScale(12)} color={themeColors.primary} />
                            </View>
                            <Text style={[styles.benefitText, { color: themeColors.text.primary }]}>{benefit}</Text>
                        </View>
                    ))}
                </View>

                {/* Purchase Button */}
                <TouchableOpacity
                    style={styles.subscribeButtonContainer}
                    onPress={handleSubscribe}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={[themeColors.primaryDark, themeColors.primary, themeColors.primaryLight]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.subscribeButton}
                    >
                        <Text style={styles.subscribeButtonText}>Get Premium Now</Text>
                    </LinearGradient>
                </TouchableOpacity>

                {/* Footer Legal */}
                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: themeColors.text.tertiary }]}>
                        By subscribing, you agree to our{' '}
                        <Text style={styles.linkText}>Terms of Service</Text>
                        {' '}and{' '}
                        <Text style={styles.linkText}>Privacy Policy</Text>.{' '}
                        <Text style={styles.linkText}>Restore Purchases</Text>.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'center',
        paddingVertical: spacing.md,
    },
    closeButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing['2xl'],
    },
    header: {
        alignItems: 'center',
        marginTop: spacing.sm,
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: scaleFont(32),
        fontFamily: typography.fontFamily.bold,
        fontWeight: typography.fontWeight.bold,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: typography.fontSize.md,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
        marginTop: spacing.sm,
        paddingHorizontal: spacing.xl,
        lineHeight: 22,
    },
    plansContainer: {
        gap: spacing.lg,
        marginBottom: spacing.xl,
    },
    planCard: {
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    planInfo: {
        gap: spacing.xs,
    },
    planLabel: {
        fontSize: typography.fontSize.lg,
        fontFamily: typography.fontFamily.bold,
        fontWeight: typography.fontWeight.bold,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    priceText: {
        fontSize: scaleFont(36),
        fontFamily: typography.fontFamily.bold,
        fontWeight: '800',
    },
    periodText: {
        fontSize: typography.fontSize.md,
        fontFamily: typography.fontFamily.medium,
    },
    saveBadgeContainer: {
        position: 'absolute',
        top: -moderateScale(14),
        right: spacing.lg,
        zIndex: 10,
    },
    saveBadge: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    saveBadgeText: {
        color: '#FFFFFF',
        fontSize: scaleFont(12),
        fontWeight: '700',
        fontFamily: typography.fontFamily.bold,
    },
    benefitsContainer: {
        marginTop: spacing.md,
        marginBottom: spacing.xl,
        gap: spacing.md,
    },
    benefitItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    checkContainer: {
        width: moderateScale(24),
        height: moderateScale(24),
        borderRadius: moderateScale(12),
        justifyContent: 'center',
        alignItems: 'center',
    },
    benefitText: {
        fontSize: typography.fontSize.md,
        fontFamily: typography.fontFamily.medium,
    },
    subscribeButtonContainer: {
        marginTop: spacing.lg,
        marginBottom: spacing.lg,
        shadowColor: '#1E40AF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 8,
    },
    subscribeButton: {
        height: moderateScale(64),
        borderRadius: borderRadius.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    subscribeButtonText: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.lg,
        fontFamily: typography.fontFamily.bold,
        fontWeight: '700',
    },
    footer: {
        alignItems: 'center',
        marginTop: spacing.md,
    },
    footerText: {
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
        lineHeight: 18,
        paddingHorizontal: spacing.md,
    },
    linkText: {
        textDecorationLine: 'none',
    },
});

export default PremiumPaywallScreen;

