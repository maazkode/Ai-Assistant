import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { spacing, borderRadius, typography } from '../../theme';
import { scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface Category {
    id: string;
    label: string;
    icon: string;
}

interface RecommendationCategoryTabsProps {
    categories: Category[];
    selectedCategory: string;
    onSelectCategory: (id: string) => void;
}

const RecommendationCategoryTabs: React.FC<RecommendationCategoryTabsProps> = ({
    categories,
    selectedCategory,
    onSelectCategory,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <View style={styles.categoryButtonsWrapper}>
            <Text style={styles.categoryButtonsTitle}>Select Category:</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoryButtonsContainer}
                contentContainerStyle={styles.categoryButtonsContent}
            >
                {categories.map((category) => (
                    <TouchableOpacity
                        key={category.id}
                        style={[
                            styles.categoryButton,
                            selectedCategory === category.id && styles.categoryButtonActive,
                        ]}
                        onPress={() => onSelectCategory(category.id)}
                        activeOpacity={0.7}
                    >
                        <Text
                            style={[
                                styles.categoryButtonIcon,
                                selectedCategory === category.id && styles.categoryButtonIconActive,
                            ]}
                        >
                            {category.icon}
                        </Text>
                        <Text
                            style={[
                                styles.categoryButtonText,
                                selectedCategory === category.id && styles.categoryButtonTextActive,
                            ]}
                        >
                            {category.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    categoryButtonsWrapper: {
        backgroundColor: themeColors.background.primary,
        borderBottomWidth: 1,
        borderBottomColor: themeColors.border.light,
        paddingVertical: spacing.sm,
    },
    categoryButtonsTitle: {
        fontSize: typography.fontSize.sm,
        fontFamily: typography.fontFamily.medium,
        color: themeColors.text.secondary,
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xs,
    },
    categoryButtonsContainer: {
        maxHeight: 48,
    },
    categoryButtonsContent: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        gap: spacing.xs,
    },
    categoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius['3xl'],
        backgroundColor: themeColors.background.secondary,
        borderWidth: 1.5,
        borderColor: themeColors.border.light,
        gap: spacing.xs / 2,
        marginRight: spacing.xs,
        shadowColor: themeColors.shadow.dark,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    categoryButtonActive: {
        backgroundColor: '#8B5CF6',
        borderColor: '#8B5CF6',
        borderWidth: 1.5,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
        transform: [{ scale: 1.03 }],
    },
    categoryButtonIcon: {
        fontSize: scaleFont(14),
    },
    categoryButtonIconActive: {
        fontSize: scaleFont(15),
    },
    categoryButtonText: {
        fontSize: typography.fontSize.xs,
        fontFamily: typography.fontFamily.semiBold,
        color: themeColors.text.primary,
    },
    categoryButtonTextActive: {
        color: '#FFFFFF',
        fontFamily: typography.fontFamily.bold,
    },
});

export default RecommendationCategoryTabs;
