import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const TravelItineraryLoading: React.FC = () => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.aiMessageContainer}>
            <View style={styles.aiAvatarContainer}>
                <FontAwesome name="robot" size={scale(18)} color={themeColors.primary} />
            </View>
            <View style={styles.aiContent}>
                <Text style={styles.aiLabel}>AI Assistant</Text>
                <View style={styles.aiBubble}>
                    <ActivityIndicator size="small" color={themeColors.primary} />
                </View>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    aiMessageContainer: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.md,
        alignItems: 'flex-start',
    },
    aiAvatarContainer: {
        width: scale(32),
        height: scale(32),
        borderRadius: moderateScale(16),
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#E0E7FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    aiContent: {
        flex: 1,
    },
    aiLabel: {
        fontSize: scaleFont(12),
        fontWeight: '600',
        color: themeColors.text.secondary,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.semiBold,
    },
    aiBubble: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        padding: spacing.md,
        borderTopLeftRadius: moderateScale(4),
        marginBottom: spacing.md,
        alignSelf: 'flex-start',
    },
});

export default TravelItineraryLoading;
