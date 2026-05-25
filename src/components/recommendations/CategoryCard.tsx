import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CategoryCardProps {
    icon?: string;
    title: string;
    subtitle: string;
    iconColor?: string;
    iconComponent?: React.ReactNode;
    isActive?: boolean;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
    icon,
    title,
    subtitle,
    iconColor,
    iconComponent,
    isActive = false,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={[styles.categoryCard, isActive && styles.categoryCardActive]}>
            <View style={styles.categoryIconContainer}>
                {iconComponent || (
                    <FontAwesome name={icon as any} size={24} color={iconColor || themeColors.text.primary} />
                )}
            </View>
            <View style={styles.categoryTextContainer}>
                <Text style={[styles.categoryTitle, isActive && styles.categoryTitleActive]} numberOfLines={2}>{title}</Text>
                <Text style={[styles.categorySubtitle, isActive && styles.categorySubtitleActive]} numberOfLines={2}>{subtitle}</Text>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    categoryCard: {
        width: (SCREEN_WIDTH - moderateScale(48) - moderateScale(12)) / 2,
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        paddingVertical: moderateScale(10),
        paddingHorizontal: moderateScale(12),
        height: scale(100),
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: moderateScale(12),
        shadowColor: themeColors.shadow.dark,
        shadowOffset: { width: 0, height: scale(2) },
        shadowOpacity: 0.05,
        shadowRadius: moderateScale(8),
        elevation: 2,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    categoryCardActive: {
        borderWidth: 2,
        borderColor: '#8B5CF6',
        backgroundColor: isDark ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF',
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: scale(4) },
        shadowOpacity: 0.2,
        shadowRadius: moderateScale(8),
        elevation: 4,
    },
    categoryIconContainer: {
        width: scale(40),
        height: scale(40),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: moderateScale(4),
        flexShrink: 0,
    },
    categoryTextContainer: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 0,
    },
    categoryTitle: {
        fontSize: scaleFont(12),
        fontWeight: '600',
        color: themeColors.text.primary,
        textAlign: 'center',
        marginBottom: moderateScale(2),
        lineHeight: scaleFont(14),
        fontFamily: typography.fontFamily.semiBold,
    },
    categorySubtitle: {
        fontSize: scaleFont(10),
        color: themeColors.text.secondary,
        textAlign: 'center',
        lineHeight: scaleFont(12),
        fontFamily: typography.fontFamily.regular,
    },
    categoryTitleActive: {
        color: '#8B5CF6',
        fontWeight: '700',
    },
    categorySubtitleActive: {
        color: isDark ? '#A78BFA' : '#7C3AED',
    },
});
