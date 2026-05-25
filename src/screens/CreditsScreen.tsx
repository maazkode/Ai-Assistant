import React from 'react';
import { handleError } from '../utils/errorHandler';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { colors, typography, spacing, borderRadius } from '../theme';
import { moderateScale } from '../utils/responsive';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { CreditsScreenProps } from '../navigation/types';

import { getAuth } from '@react-native-firebase/auth';
import { getUserDocument, UserDocument } from '../services/firebaseUserHandler';

const CreditsScreen: React.FC<CreditsScreenProps> = ({ navigation }) => {
    const [userDoc, setUserDoc] = React.useState<UserDocument | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchCredits = async () => {
            try {
                const auth = getAuth();
                const user = auth.currentUser;
                if (user) {
                    const doc = await getUserDocument(user.uid);
                    setUserDoc(doc);
                }
            } catch (error) {
                handleError(error);
            } finally {
                setLoading(false);
            }
        };

        fetchCredits();
    }, []);

    const plans = [
        {
            id: '1',
            credits: 150,
            price: 'Rs 7,000',
            description: 'For power users',
            icon: 'rocket',
            badge: null,
        },
        {
            id: '2',
            credits: 60,
            price: 'Rs 3,350',
            description: 'Most popular',
            icon: 'droplet',
            badge: 'BEST SAVINGS',
            badgeColor: '#FBBF24',
        },
        {
            id: '3',
            credits: 20,
            price: 'Rs 1,400',
            description: 'For power users',
            icon: 'rocket',
            badge: 'BEST VALUE',
            badgeColor: '#EF4444',
        },
    ];

    const renderPlan = (plan: typeof plans[0]) => (
        <TouchableOpacity
            key={plan.id}
            style={[
                styles.planCard,
                plan.badge === 'BEST SAVINGS' && styles.popularPlanCard
            ]}
            activeOpacity={0.8}
        >
            {plan.badge && (
                <View style={[styles.badge, { backgroundColor: plan.badgeColor }]}>
                    <Text style={styles.badgeText}>{plan.badge}</Text>
                </View>
            )}

            <View style={styles.planIconContainer}>
                <FontAwesome
                    name={plan.icon}
                    size={moderateScale(24)}
                    color={plan.badge === 'BEST SAVINGS' ? '#3B82F6' : '#6366F1'}
                />
            </View>

            <View style={styles.planInfo}>
                <Text style={styles.planCredits}>{plan.credits} Credits</Text>
                <Text style={styles.planPrice}>{plan.price}</Text>
                <Text style={styles.planDescription}>{plan.description}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.FULL}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <FontAwesome name="xmark" size={moderateScale(24)} color={colors.text.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.titleSection}>
                    <Text style={styles.title}>Choose Your Plan</Text>
                    <Text style={styles.subtitle}>
                        Get unlimited UI generations with our subscription or purchase credits as you go.
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>Pay As You Go</Text>

                <View style={styles.plansContainer}>
                    <View style={styles.topPlansRow}>
                        {plans.slice(0, 2).map(renderPlan)}
                    </View>
                    {renderPlan(plans[2])}
                </View>

                <View style={styles.footerSection}>
                    <Text style={styles.currentCredits}>
                        You have {userDoc?.credits?.total ?? 0} total credits.
                    </Text>
                    {userDoc && (
                        <Text style={styles.creditBreakdown}>
                            ( Free: {userDoc.credits?.free ?? 0} • Paid: {userDoc.credits?.paid ?? 0} )
                        </Text>
                    )}
                    <Text style={styles.footerNote}>
                        Cancel anytime • No hidden fees • Secure payments
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.primary,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        flexDirection: 'row',
        justifyContent: 'flex-start',
    },
    closeButton: {
        padding: spacing.xs,
    },
    scrollContent: {
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.xl,
    },
    titleSection: {
        alignItems: 'center',
        marginTop: spacing.md,
        marginBottom: spacing.xl,
    },
    title: {
        fontSize: typography.fontSize['2xl'],
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
        textAlign: 'center',
        marginBottom: spacing.sm,
    },
    subtitle: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        textAlign: 'center',
        lineHeight: 20,
        paddingHorizontal: spacing.md,
    },
    sectionTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
        marginBottom: spacing.lg,
    },
    plansContainer: {
        gap: spacing.lg,
    },
    topPlansRow: {
        flexDirection: 'row',
        gap: spacing.lg,
    },
    planCard: {
        flex: 1,
        backgroundColor: colors.background.secondary,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.border.light,
        position: 'relative',
        minHeight: moderateScale(140),
        justifyContent: 'center',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 10,
            },
            android: {
                elevation: 2,
            },
        }),
    },
    popularPlanCard: {
        borderColor: '#FDE68A',
        borderWidth: 2,
    },
    badge: {
        position: 'absolute',
        top: -12,
        right: 12,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
    },
    badgeText: {
        fontSize: moderateScale(10),
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    planIconContainer: {
        marginBottom: spacing.sm,
    },
    planInfo: {
        gap: 2,
    },
    planCredits: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    planPrice: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    planDescription: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
    },
    footerSection: {
        alignItems: 'center',
        marginTop: spacing['3xl'],
        gap: spacing.xs,
    },
    currentCredits: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        fontFamily: typography.fontFamily.medium,
    },
    creditBreakdown: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
        marginTop: spacing.xs,
    },
    footerNote: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
        opacity: 0.8,
    },
});

export default CreditsScreen;
