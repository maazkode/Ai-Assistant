import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Language } from '../../types/languages';
import { useTheme } from '../../context/ThemeContext';

interface TranslateLanguagePickerProps {
    selectedFrom: Language;
    selectedTo: Language;
    onOpenPicker: (type: 'from' | 'to') => void;
    onSwap: () => void;
}

const TranslateLanguagePicker: React.FC<TranslateLanguagePickerProps> = ({
    selectedFrom,
    selectedTo,
    onOpenPicker,
    onSwap,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.chatLanguageContainer}>
            <TouchableOpacity
                style={styles.chatLanguageButton}
                activeOpacity={0.7}
                onPress={() => onOpenPicker('from')}
            >
                <Text style={styles.flagIcon}>{selectedFrom.flag}</Text>
                <Text style={styles.chatLanguageText} numberOfLines={1}>{selectedFrom.name}</Text>
                <FontAwesome name="chevron-down" size={moderateScale(10)} color={themeColors.text.secondary} />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.swapButtonCenter}
                onPress={onSwap}
                activeOpacity={0.7}
                hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            >
                <FontAwesome name="right-left" size={moderateScale(16)} color={themeColors.text.primary} />
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.chatLanguageButton}
                activeOpacity={0.7}
                onPress={() => onOpenPicker('to')}
            >
                <Text style={styles.flagIcon}>{selectedTo.flag}</Text>
                <Text style={styles.chatLanguageText} numberOfLines={1}>{selectedTo.name}</Text>
                <FontAwesome name="chevron-down" size={moderateScale(10)} color={themeColors.text.secondary} />
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    chatLanguageContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: themeColors.background.primary,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
    },
    chatLanguageButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isDark ? themeColors.background.secondary : '#F3F4F6',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: moderateScale(20),
        gap: spacing.xs,
    },
    flagIcon: {
        fontSize: moderateScale(14),
    },
    chatLanguageText: {
        fontSize: moderateScale(12),
        fontWeight: '600',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.semiBold,
        maxWidth: '70%',
    },
    swapButtonCenter: {
        width: moderateScale(32),
        height: moderateScale(32),
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
    },
});

export default TranslateLanguagePicker;
