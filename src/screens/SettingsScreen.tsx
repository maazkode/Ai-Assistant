import React, { useState } from 'react';
import { handleError, showInfoModal, showConfirmModal } from '../utils/errorHandler';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Linking,
    Platform,
    Image,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { colors, spacing, typography } from '../theme';
import { moderateScale } from '../utils/responsive';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { useTheme } from '../context/ThemeContext';
import Avatar from '../components/common/Avatar';
import { RootStackParamList, SettingsScreenProps } from '../navigation/types';
import { ROUTES } from '../navigation/routes';
import { signOut, getCurrentUser, deleteAccount } from '../services/googleAuth.service';
import { useAds } from '../context/AdContext';
import { FirebaseAuthTypes, getAuth, onAuthStateChanged } from '@react-native-firebase/auth';

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
    const { isDark, toggleTheme, colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);
    const [user, setUser] = useState<FirebaseAuthTypes.User | null>(getCurrentUser());
    const [isDeleting, setIsDeleting] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const { isPaidUser } = useAds();

    React.useEffect(() => {
        const auth = getAuth();
        const unsubscribe = onAuthStateChanged(auth, (userState: FirebaseAuthTypes.User | null) => {
            setUser(userState);
        });
        return unsubscribe; // unsubscribe on unmount
    }, []);

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);
            await signOut();
            navigation.replace(ROUTES.WELCOME);
        } catch (error) {
            handleError(error, { title: 'Logout Failed', message: 'Failed to log out. Please try again.' });
        } finally {
            setIsLoggingOut(false);
        }
    };

    const handleDeleteAccount = async () => {
        try {
            setIsDeleting(true);
            await deleteAccount();
            navigation.replace(ROUTES.WELCOME);
            showInfoModal('Account Deleted', 'Your account has been permanently deleted.');
        } catch (error: any) {
            // Error is already handled in service, but we can add specific logic here if needed
            if (error.code === 'auth/requires-recent-login') {
                // The service already shows a modal with instructions
            }
        } finally {
            setIsDeleting(false);
        }
    };

    const handlePress = (title: string) => {
        showInfoModal(title, `${title} settings will be implemented in the next update!`);
    };

    const renderSettingItem = (
        icon: string,
        title: string,
        onPress?: () => void,
        rightElement?: React.ReactNode,
        color?: string,
        subtitle?: string
    ) => {
        const iconColor = color || themeColors.text.primary;
        return (
            <TouchableOpacity
                style={styles.settingItem}
                onPress={onPress}
                disabled={!onPress}
                activeOpacity={0.7}
            >
                <View style={[styles.iconContainer, { backgroundColor: `${iconColor}15` }]}>
                    <FontAwesome name={icon} size={moderateScale(18)} color={iconColor} />
                </View>
                <View style={styles.settingTextContainer}>
                    <Text style={[styles.settingTitle, { color: iconColor === colors.error ? colors.error : themeColors.text.primary }]}>
                        {title}
                    </Text>
                    {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
                </View>
                {rightElement ? (
                    rightElement
                ) : (
                    <FontAwesome name="chevron-right" size={moderateScale(12)} color={themeColors.text.tertiary} />
                )}
            </TouchableOpacity>
        );
    };

    const renderSection = (title: string, children: React.ReactNode) => (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionContent}>{children}</View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.VERTICAL}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.7}
                >
                    <FontAwesome name="arrow-left" size={moderateScale(20)} color={themeColors.text.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={styles.headerPlaceholder} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Profile Card */}
                <View style={styles.profileCard}>
                    {user?.photoURL ? (
                        <Image
                            source={{ uri: user.photoURL as string }}
                            style={{ width: moderateScale(60), height: moderateScale(60), borderRadius: 40 }}
                        />
                    ) : (
                        <Avatar size={moderateScale(80)} />
                    )}
                    <View style={styles.profileInfo}>
                        <Text style={styles.userName}>{user?.displayName || 'Guest User'}</Text>
                        <Text style={styles.userEmail}>{user?.email || 'Not signed in'}</Text>
                        {/* <TouchableOpacity style={styles.editProfileButton} onPress={() => handlePress('Edit Profile')}>
                    <Text style={styles.editProfileText}>Edit Profile</Text>
                </TouchableOpacity> */}
                    </View>
                </View>

                {/* Premium Banner - HIDE FOR PAID USERS */}
                {!isPaidUser && (
                    <TouchableOpacity
                        style={styles.premiumBanner}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate(ROUTES.PREMIUM_PAYWALL)}
                    >
                        <View style={styles.premiumTextContainer}>
                            <Text style={styles.premiumTitle}>Upgrade to Premium</Text>
                            <Text style={styles.premiumSubtitle}>Get unlimited messages & advanced models</Text>
                        </View>
                        <View style={styles.premiumIconContainer}>
                            <FontAwesome name="crown" size={moderateScale(24)} color="#FFD700" />
                        </View>
                    </TouchableOpacity>
                )}

                {/* Sections */}
                {renderSection(
                    'App Settings',
                    <>
                        {renderSettingItem(
                            'moon',
                            'Dark Mode',
                            undefined,
                            <Switch
                                value={isDark}
                                onValueChange={toggleTheme}
                                trackColor={{ false: themeColors.border.medium, true: themeColors.primary }}
                                thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
                            />,
                            '#5856D6'
                        )}
                    </>
                )}

                {renderSection(
                    'Account',
                    <>
                        {renderSettingItem('shield-halved', 'Privacy & Security', () => handlePress('Privacy'))}
                        {renderSettingItem('credit-card', 'Subscription', () => navigation.navigate(ROUTES.PREMIUM_PAYWALL))}
                    </>
                )}

                {renderSection(
                    'About',
                    <>
                        {renderSettingItem('star', 'Rate the App', () => handlePress('Rate'))}
                        {renderSettingItem('file-lines', 'Terms of Service', () => handlePress('Terms'))}
                        {renderSettingItem('envelope', 'Contact Support', () => Linking.openURL('mailto:support@aiassistant.com'))}
                    </>
                )}

                <TouchableOpacity
                    style={[styles.logoutButton, (isLoggingOut || isDeleting) && { opacity: 0.7 }]}
                    disabled={isLoggingOut || isDeleting}
                    onPress={() => showConfirmModal(
                        'Logout',
                        'Are you sure you want to logout?',
                        handleLogout,
                        'Logout',
                        'Cancel'
                    )}
                >
                    {isLoggingOut ? (
                        <ActivityIndicator size="small" color={themeColors.error} />
                    ) : (
                        <>
                            <FontAwesome name="right-from-bracket" size={moderateScale(18)} color={themeColors.error} />
                            <Text style={styles.logoutText}>Log Out</Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.logoutButton, (isDeleting || isLoggingOut) && { opacity: 0.7 }]}
                    disabled={isDeleting || isLoggingOut}
                    onPress={() => showConfirmModal(
                        'Delete Account',
                        'Are you sure you want to delete your account? This action is permanent and cannot be undone.',
                        handleDeleteAccount,
                        'Delete',
                        'Cancel'
                    )}
                >
                    {isDeleting ? (
                        <ActivityIndicator size="small" color={themeColors.error} />
                    ) : (
                        <>
                            <FontAwesome name="user-xmark" size={moderateScale(18)} color={themeColors.error} />
                            <Text style={styles.logoutText}>Delete Account</Text>
                        </>
                    )}
                </TouchableOpacity>

                <Text style={styles.versionText}>Version 1.0.0 (Build 100)</Text>
                <View style={styles.bottomPadding} />
            </ScrollView>
        </SafeAreaView>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: themeColors.background.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.base,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    backButton: {
        padding: spacing.sm,
    },
    headerTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    headerPlaceholder: {
        width: moderateScale(40),
    },
    scrollContent: {
        padding: spacing.lg,
    },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.secondary,
        padding: spacing.lg,
        borderRadius: 20,
        marginBottom: spacing.base,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    profileInfo: {
        marginLeft: spacing.lg,
        flex: 1,
    },
    userName: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    userEmail: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
        marginTop: 2,
    },
    editProfileButton: {
        marginTop: spacing.sm,
        backgroundColor: themeColors.primary + '15',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: 10,
        alignSelf: 'flex-start',
    },
    editProfileText: {
        fontSize: typography.fontSize.xs,
        color: themeColors.primary,
        fontWeight: typography.fontWeight.medium,
        fontFamily: typography.fontFamily.medium,
    },
    premiumBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1F1F1F',
        padding: spacing.lg,
        borderRadius: 20,
        marginBottom: spacing.xl,
    },
    premiumTextContainer: {
        flex: 1,
    },
    premiumTitle: {
        color: '#FFFFFF',
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        fontFamily: typography.fontFamily.bold,
    },
    premiumSubtitle: {
        color: '#A0A0A0',
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.regular,
        marginTop: 4,
    },
    premiumIconContainer: {
        width: moderateScale(50),
        height: moderateScale(50),
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.tertiary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: spacing.base,
        marginLeft: spacing.xs,
    },
    sectionContent: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    iconContainer: {
        width: moderateScale(36),
        height: moderateScale(36),
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    settingTextContainer: {
        flex: 1,
    },
    settingTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.medium,
    },
    settingSubtitle: {
        fontSize: typography.fontSize.xs,
        color: themeColors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
        marginTop: 2,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
        backgroundColor: themeColors.error + '10',
        borderRadius: 20,
        marginTop: spacing.md,
        borderWidth: 1,
        borderColor: themeColors.error + '20',
    },
    logoutText: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.error,
        marginLeft: spacing.sm,
        fontFamily: typography.fontFamily.bold,
    },
    versionText: {
        textAlign: 'center',
        marginTop: spacing.xl,
        fontSize: typography.fontSize.xs,
        color: themeColors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
    },
    bottomPadding: {
        // height: spacing['4xl'],
    },
});

export default SettingsScreen;
