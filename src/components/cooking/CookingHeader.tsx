import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface CookingHeaderProps {
    onBack: () => void;
}

const CookingHeader: React.FC<CookingHeaderProps> = ({ onBack }) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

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
                <Text style={styles.headerTitle}>Cooking Helper</Text>
            </View>

            <View style={styles.headerSpacer} />
        </View>
    );
};

const createStyles = (themeColors: any) => StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
        backgroundColor: themeColors.background.primary,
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
    headerTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semiBold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
    },
    headerSpacer: {
        width: moderateScale(40),
    },
});

export default CookingHeader;
