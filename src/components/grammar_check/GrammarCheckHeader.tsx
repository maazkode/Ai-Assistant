import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface GrammarCheckHeaderProps {
    onBack: () => void;
}

const GrammarCheckHeader: React.FC<GrammarCheckHeaderProps> = ({ onBack }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.header}>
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

            <View style={styles.headerCenter}>
                <Text style={styles.headerTitle}>Grammar Check ✏️</Text>
            </View>

            <View style={styles.headerSpacer} />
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
    headerButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: typography.fontSize.lg,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
    },
    headerSpacer: {
        width: moderateScale(40),
    },
});

export default GrammarCheckHeader;
