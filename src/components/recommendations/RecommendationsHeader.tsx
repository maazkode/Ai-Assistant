import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale, scale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface RecommendationsHeaderProps {
    onBack: () => void;
    onFavorite?: () => void;
}

const RecommendationsHeader: React.FC<RecommendationsHeaderProps> = ({ onBack, onFavorite }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.headerContainer}>
            <View style={styles.screenHeader}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={onBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <FontAwesome
                        name="arrow-left"
                        size={moderateScale(20)}
                        color={themeColors.text.primary}
                    />
                </TouchableOpacity>

                <View style={styles.headerTitleContainer}>
                    <FontAwesome
                        name="wand-magic-sparkles"
                        size={moderateScale(16)}
                        color={themeColors.text.primary}
                        style={{ marginRight: spacing.xs }}
                    />
                    <Text style={styles.headerTitle}>Recommendations</Text>
                </View>

                <View style={styles.headerSpacer} />
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    headerContainer: {
        backgroundColor: themeColors.background.primary,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    screenHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    backButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    headerTitleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    headerRight: {
        width: moderateScale(40),
        alignItems: 'flex-end',
    },
    headerIconButton: {
        padding: spacing.xs,
    },
});

export default RecommendationsHeader;
