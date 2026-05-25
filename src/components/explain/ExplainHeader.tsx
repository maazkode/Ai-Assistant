import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface ExplainHeaderProps {
    onBack: () => void;
}

const ExplainHeader: React.FC<ExplainHeaderProps> = ({ onBack }) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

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
                        size={moderateScale(22)}
                        color={themeColors.text.primary}
                    />
                </TouchableOpacity>

                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Explain / Simplify</Text>
                    <FontAwesome
                        name="comment"
                        size={moderateScale(18)}
                        color={themeColors.text.secondary}
                        style={styles.headerCommentIcon}
                    />
                </View>

                <View style={styles.headerSpacer} />
            </View>

            {/* Gradient Progress Bar */}
            <View style={styles.gradientBar} />
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    headerContainer: {
        backgroundColor: themeColors.background.primary,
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
    headerTitle: {
        fontSize: moderateScale(18),
        fontWeight: '700',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    headerCommentIcon: {
        marginLeft: spacing.xs,
    },
    headerSpacer: {
        width: moderateScale(40),
    },
    gradientBar: {
        height: moderateScale(3),
        width: '100%',
        backgroundColor: '#5FB8B0', // Teal color from the original design
    },
});

export default ExplainHeader;
