import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface TranslateHeaderProps {
    onBack: () => void;
}

const TranslateHeader: React.FC<TranslateHeaderProps> = ({ onBack }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.headerContainer}>
            <View style={styles.header}>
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
                        name="globe"
                        size={moderateScale(16)}
                        color={themeColors.text.primary}
                        style={styles.headerIcon}
                    />
                    <Text style={styles.headerTitle}>Translate Chat</Text>
                </View>
                <View style={{ width: moderateScale(40) }} />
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
    header: {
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
        gap: spacing.xs,
    },
    headerIcon: {
        marginRight: spacing.xs,
    },
    headerTitle: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
});

export default TranslateHeader;
