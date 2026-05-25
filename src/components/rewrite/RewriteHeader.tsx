import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface RewriteHeaderProps {
    onBack: () => void;
}

const RewriteHeader: React.FC<RewriteHeaderProps> = ({ onBack }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={onBack}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <FontAwesome
                        name="arrow-left"
                        size={moderateScale(20)}
                        color={themeColors.text.primary}
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.headerCenter}>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Rewrite / Improve</Text>
                </View>
            </View>

            <View style={styles.headerRight} />
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: themeColors.background.primary,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    headerLeft: {
        width: moderateScale(40),
        height: moderateScale(40),
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    headerButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerRight: {
        width: moderateScale(40),
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    headerTitle: {
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: scaleFont(18),
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
});

export default RewriteHeader;
