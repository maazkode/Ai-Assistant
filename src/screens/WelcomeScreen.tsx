import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Platform,
  Image,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../theme';
import { moderateScale, isTablet } from '../utils/responsive';
import { useTheme } from '../context/ThemeContext';
import { SAFE_AREA_EDGES, STATUS_BAR_CONFIG } from '../utils/safeArea';
import type { WelcomeScreenProps } from '../navigation/types';
import { ROUTES } from '../navigation/routes';
import { signInWithGoogle } from '../services/googleAuth.service';
import { handleError } from '../utils/errorHandler';
import { statusCodes } from '@react-native-google-signin/google-signin';

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    // Permission handled centrally in RootNavigator
  }, []);

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      const userCredential = await signInWithGoogle();

      if (userCredential) {
        // Successfully signed in
        console.log('✅ User signed in:', userCredential.user.displayName);
        navigation.replace(ROUTES.PREMIUM_PAYWALL, { fromOnboarding: true });
      }
      // If null, user cancelled - just stay on screen
    } catch (error: any) {
      console.log('❌ Sign-in error:', error);
      const code = error?.code ?? error?.nativeErrorCode ?? error?.status;
      const message = String(error?.message ?? '').toLowerCase();
      const isCancelled =
        code === statusCodes.SIGN_IN_CANCELLED ||
        code === 'SIGN_IN_CANCELLED' ||
        code === 'ERR_CANCELED' ||
        code === 12501 ||
        message.includes('cancel');

      if (isCancelled) {
        return; // do nothing
      }

      handleError(error, {
        title: 'Sign-In Failed',
        message: `Sign-in failed with error: ${error.message || JSON.stringify(error)}`,
      });
    } finally {
      setIsSigningIn(false);
    }
  };



  return (
    <SafeAreaView style={styles.container} edges={SAFE_AREA_EDGES.FULL}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero Section */}
        <View style={styles.topSection}>
          <View style={styles.heroSection}>
            {/* 3D Character Placeholder */}
            <View style={styles.characterContainer}>
              <View style={styles.characterCircle}>
                <Image
                  source={require('../../assets/images/main_image.png')}
                  style={styles.robotImage}
                  resizeMode="contain"
                />
              </View>

              {/* Floating Icons */}

            </View>

            {/* Title */}
            <Text style={styles.title}>Your Everyday AI</Text>
            <Text style={styles.title}>Companion</Text>

            {/* Subtitle */}
            <Text style={styles.subtitle}>
              One smart chat for answers, ideas, code, and everyday life help.
            </Text>
          </View>

        </View>

        {/* CTA Buttons */}
        <View style={styles.bottomSection}>
          <View style={styles.ctaContainer}>
            {/* Continue with Apple/Google */}
            {Platform.OS === 'ios' ? (
              <TouchableOpacity
                style={styles.appleButton}
                onPress={handleSignIn}
                activeOpacity={0.8}
              >
                <FontAwesome
                  name="apple"
                  size={moderateScale(20)}
                  color={themeColors.white}
                  style={styles.appleIcon}
                />
                <Text style={styles.appleButtonText}>Continue with Apple</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.googleButton, isSigningIn && { opacity: 0.7 }]}
                onPress={handleSignIn}
                activeOpacity={0.8}
                disabled={isSigningIn}
              >
                {isSigningIn ? (
                  <ActivityIndicator color={themeColors.primary} size="small" />
                ) : (
                  <>
                    <View style={styles.googleIcon}>
                      <Text style={styles.googleG}>G</Text>
                    </View>
                    <Text style={styles.googleButtonText}>Continue with Google</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

          </View>

          {/* Terms and Privacy */}
          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>
              By continuing, you agree to our{' '}
              <Text style={styles.footerLink}>Terms</Text> and{' '}
              <Text style={styles.footerLink}>Privacy Policy</Text>.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
  },
  bottomSection: {
    paddingBottom: spacing.lg,
  },
  heroSection: {
    alignItems: 'center',
  },
  characterContainer: {
    width: moderateScale(210),
    height: moderateScale(210),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    position: 'relative',
  },
  characterCircle: {
    width: moderateScale(220),
    height: moderateScale(220),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  robotImage: {
    width: '100%',
    height: '100%',
  },
  floatingIcon: {
    position: 'absolute',
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    backgroundColor: themeColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: themeColors.shadow.dark,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  floatingIcon1: {
    top: moderateScale(5),
    left: moderateScale(20),
  },
  floatingIcon2: {
    top: moderateScale(10),
    right: moderateScale(15),
  },
  floatingIcon3: {
    bottom: moderateScale(50),
    left: moderateScale(5),
  },
  floatingIcon4: {
    bottom: moderateScale(45),
    right: moderateScale(20),
  },
  floatingIcon5: {
    top: moderateScale(70),
    left: moderateScale(5),
  },
  title: {
    fontSize: isTablet() ? typography.fontSize['3xl'] : typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: themeColors.text.primary,
    textAlign: 'center',
    lineHeight: isTablet() ? typography.fontSize['3xl'] * 1.2 : typography.fontSize['2xl'] * 1.2,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    lineHeight: typography.fontSize.sm * 1.5,
    paddingHorizontal: spacing.base,
    maxWidth: moderateScale(350),
  },
  featuresContainer: {
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.background.secondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: borderRadius.xl,
    shadowColor: themeColors.shadow.light,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  featureIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  featureTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semiBold,
    fontFamily: typography.fontFamily.semiBold,
    color: themeColors.text.primary,
    flex: 1,
  },
  ctaContainer: {
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themeColors.background.secondary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius['2xl'],
    borderWidth: 1,
    borderColor: themeColors.border.light,
    shadowColor: themeColors.shadow.light,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  googleIcon: {
    width: moderateScale(24),
    height: moderateScale(24),
    borderRadius: moderateScale(12),
    backgroundColor: themeColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  googleG: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: '#4285F4',
  },
  googleButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: themeColors.text.primary,
  },
  appleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themeColors.text.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius['2xl'],
    shadowColor: themeColors.shadow.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  appleIcon: {
    marginRight: spacing.sm,
  },
  appleButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    fontFamily: typography.fontFamily.medium,
    color: themeColors.white,
  },
  skipText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  footerContainer: {
    paddingBottom: spacing.xs,
  },
  footerText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.tertiary,
    textAlign: 'center',
    lineHeight: typography.fontSize.xs * 1.6,
  },
  footerLink: {
    color: themeColors.primary,
    textDecorationLine: 'underline',
  },
});

export default WelcomeScreen;
