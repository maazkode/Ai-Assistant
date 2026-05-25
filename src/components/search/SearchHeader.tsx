import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { removeEmojis } from '../../utils/textUtils';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { spacing, typography, borderRadius } from '../../theme';
import { moderateScale, scale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface SearchHeaderProps {
    searchQuery: string;
    onSearchChange: (text: string) => void;
    onSearchSubmit: () => void;
    onBack: () => void;
    isListening: boolean;
    onVoicePress: () => void;
    horizontalPadding?: number;
}

const SearchHeader: React.FC<SearchHeaderProps> = ({
    searchQuery,
    onSearchChange,
    onSearchSubmit,
    onBack,
    isListening,
    onVoicePress,
    horizontalPadding = spacing.base,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    const handleSearchChange = (text: string) => {
        onSearchChange(removeEmojis(text));
    };

    return (
        <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={onBack}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <FontAwesome
                    name="arrow-left"
                    size={moderateScale(20)}
                    color={themeColors.text.primary}
                />
            </TouchableOpacity>

            <View style={styles.searchBarContainer}>
                <FontAwesome
                    name="magnifying-glass"
                    size={moderateScale(18)}
                    color={themeColors.text.tertiary}
                    style={styles.searchIcon}
                />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search across all modules..."
                    placeholderTextColor={themeColors.text.tertiary}
                    value={searchQuery}
                    onChangeText={handleSearchChange}
                    autoFocus
                    returnKeyType="search"
                    onSubmitEditing={onSearchSubmit}
                />
                <TouchableOpacity
                    style={[
                        styles.voiceButton,
                        isListening && { backgroundColor: themeColors.warning, borderRadius: 16 }
                    ]}
                    onPress={onVoicePress}
                    activeOpacity={0.7}
                >
                    <FontAwesome
                        name="microphone"
                        size={moderateScale(18)}
                        color={isListening ? themeColors.white : themeColors.text.secondary}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: 'transparent',
    },
    backButton: {
        // backgroundColor: 'red',
        width: moderateScale(30),
        height: moderateScale(40),
        justifyContent: 'center',
        marginRight: spacing.sm,
    },
    searchBarContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: isDark ? themeColors.background.secondary : '#dbd9d95b',
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        height: moderateScale(48),
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    searchIcon: {
        marginRight: spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: typography.fontSize.base,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.regular,
        padding: 0,
    },
    voiceButton: {
        width: moderateScale(32),
        height: moderateScale(32),
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default SearchHeader;
