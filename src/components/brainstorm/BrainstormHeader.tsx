import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface BrainstormHeaderProps {
    onBack: () => void;
    title?: string;
}

const BrainstormHeader: React.FC<BrainstormHeaderProps> = ({
    onBack,
    title = 'Brainstorm AI'
}) => {
    const { colors: themeColors } = useTheme();
    const styles = createStyles(themeColors);

    return (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={onBack}
                activeOpacity={0.7}
            >
                <FontAwesome name="arrow-left" size={moderateScale(20)} color={themeColors.text.primary} />
            </TouchableOpacity>

            <View style={styles.titleContainer}>
                <FontAwesome name="lightbulb" size={moderateScale(18)} color={themeColors.primary} style={styles.icon} />
                <Text style={styles.title}>{title}</Text>
            </View>
            <View style={styles.placeholder} />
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
    backButton: {
        width: moderateScale(40),
        height: moderateScale(40),
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    titleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    icon: {
        marginRight: spacing.xs,
    },
    title: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    placeholder: {
        width: moderateScale(40),
    },
});

export default BrainstormHeader;
