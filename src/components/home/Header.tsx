import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import Avatar from '../common/Avatar';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface HeaderProps {
  userName: string;
  userAvatar?: any;
  onAvatarPress?: () => void;
  onSettingsPress?: () => void;
  credits?: number;
  onCreditsPress?: () => void;
  style?: ViewStyle;
  isPremium?: boolean;
}


const Header: React.FC<HeaderProps> = ({
  userName,
  userAvatar,
  onAvatarPress,
  onSettingsPress,
  credits = 0,
  onCreditsPress,
  style,
  isPremium = false,
}) => {

  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity onPress={onAvatarPress} activeOpacity={0.7}>
        <Avatar source={userAvatar} size={moderateScale(50)} />
      </TouchableOpacity>

      <Text style={styles.greeting}>Welcome back, {userName}!</Text>

      <TouchableOpacity
        style={[
          styles.creditsButton,
          isPremium && { borderColor: '#FBBF24', backgroundColor: 'rgba(251, 191, 36, 0.1)' }
        ]}
        onPress={onCreditsPress}
        activeOpacity={0.7}
      >
        <FontAwesome
          name={isPremium ? "crown" : "coins"}
          size={moderateScale(14)}
          color="#FBBF24"
        />
        <Text style={[styles.creditsText, isPremium && { color: '#FBBF24' }]}>
          {credits}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={onSettingsPress}
        activeOpacity={0.7}
      >
        <FontAwesome name="gear" size={moderateScale(22)} color={themeColors.text.primary} />
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    // flex: 1, // Removed to avoid layout issues in some containers
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  greeting: {
    flex: 1,
    marginLeft: moderateScale(8),
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
  },
  settingsButton: {
    width: moderateScale(40),
    height: moderateScale(40),
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: moderateScale(4),
  },
  creditsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: themeColors.isDark ? themeColors.background.tertiary : themeColors.white,
    paddingHorizontal: moderateScale(10),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
    gap: moderateScale(6),
    borderWidth: themeColors.isDark ? 0 : 1,
    borderColor: 'black',
  },
  creditsText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.isDark ? themeColors.text.primary : themeColors.text.black,
    fontFamily: typography.fontFamily.bold,
  },
});

export default Header;
