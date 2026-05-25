import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import LinearGradient from 'react-native-linear-gradient';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CategoryCardProps {
    title: string;
    subtitle: string;
    iconComponent: React.ReactNode;
    isActive?: boolean;
    horizontalLayout?: boolean;
    fullWidth?: boolean;
}

const CategoryCard: React.FC<CategoryCardProps & { themeColors: any, isDark: boolean, styles: any }> = ({
    title,
    subtitle,
    iconComponent,
    isActive = false,
    horizontalLayout = false,
    fullWidth = false,
    themeColors,
    isDark,
    styles,
}) => (
    <View style={[
        styles.categoryCard,
        isActive && styles.categoryCardActive,
        fullWidth && styles.categoryCardFullWidth,
        { backgroundColor: themeColors.background.secondary, borderColor: themeColors.border.light },
        isActive && { borderColor: themeColors.primary, backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : '#F9FAFB', borderWidth: 2 }
    ]}>
        <View style={[
            styles.categoryCardContent,
            horizontalLayout && styles.categoryCardContentHorizontal
        ]}>
            <View style={[
                styles.categoryIconContainer,
                horizontalLayout && styles.categoryIconContainerHorizontal
            ]}>
                {iconComponent}
            </View>
            <View style={styles.categoryTextContainer}>
                <Text style={[styles.categoryTitle, { color: themeColors.text.primary }, isActive && { color: themeColors.primary }]} numberOfLines={2}>
                    {title}
                </Text>
                <Text style={[styles.categorySubtitle, { color: themeColors.text.secondary }, isActive && { color: isDark ? themeColors.primaryLight : themeColors.primaryDark }]} numberOfLines={2}>
                    {subtitle}
                </Text>
            </View>
        </View>
    </View>
);

interface CodeSampleCardProps {
    title: string;
    code: string;
    onTry: () => void;
}

const CodeSampleCard: React.FC<CodeSampleCardProps & { themeColors: any, isDark: boolean, styles: any }> = ({ title, code, onTry, themeColors, isDark, styles }) => (
    <View style={[styles.codeSampleCard, { backgroundColor: themeColors.background.secondary, borderColor: themeColors.border.light }]}>
        <Text style={[styles.codeSampleTitle, { color: themeColors.text.primary }]}>{title}</Text>
        <View style={styles.codeBlock}>
            <Text style={styles.codeText}>{code}</Text>
        </View>
        <TouchableOpacity
            style={[styles.tryButton, { backgroundColor: isDark ? themeColors.background.tertiary : '#F3F4F6' }]}
            onPress={onTry}
            activeOpacity={0.7}
        >
            <Text style={[styles.tryButtonText, { color: themeColors.text.primary }]}>Try this</Text>
        </TouchableOpacity>
    </View>
);

interface CodeHelperEmptyStateProps {
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
    onPromptPress: (prompt: string) => void;
    onSampleCode: (code: string, prompt: string) => void;
}

const CodeHelperEmptyState: React.FC<CodeHelperEmptyStateProps> = ({
    selectedCategory,
    onSelectCategory,
    onPromptPress,
    onSampleCode,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    return (
        <>
            <View style={[styles.emptyStateHeader, { backgroundColor: isDark ? themeColors.background.tertiary : '#E5E9F7' }]}>
                <View style={styles.iconContainer}>
                    <LinearGradient
                        colors={[themeColors.primary, themeColors.secondary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconGradient}
                    >
                        <View style={[styles.iconInner, { backgroundColor: themeColors.white }]}>
                            <Text style={[styles.iconText, { color: themeColors.primary }]}>&lt;/&gt;</Text>
                        </View>
                    </LinearGradient>
                </View>
                <Text style={[styles.title, { color: themeColors.text.primary }]}>Coding Assistant</Text>
                <Text style={[styles.subtitle, { color: themeColors.text.secondary }]}>
                    Write, debug, explain, optimise — all in one smart coding space.
                </Text>
            </View>

            <View style={styles.categoryGrid}>
                <TouchableOpacity
                    onPress={() => onSelectCategory('Generate')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Generate Code"
                        subtitle="Generate code from plain English."
                        iconComponent={
                            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#3B82F610' }]}>
                                <FontAwesome
                                    name="wand-magic-sparkles"
                                    size={moderateScale(20)}
                                    color={themeColors.primary}
                                />
                            </View>
                        }
                        isActive={selectedCategory === 'Generate'}
                        themeColors={themeColors}
                        isDark={isDark}
                        styles={styles}
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => onSelectCategory('Fix')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Fix & Debug"
                        subtitle="Find errors and improve structure."
                        iconComponent={
                            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#3B82F610' }]}>
                                <FontAwesome
                                    name="screwdriver-wrench"
                                    size={moderateScale(20)}
                                    color={themeColors.primary}
                                />
                            </View>
                        }
                        isActive={selectedCategory === 'Fix'}
                        themeColors={themeColors}
                        isDark={isDark}
                        styles={styles}
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => onSelectCategory('Explain')}
                    activeOpacity={0.7}
                    style={styles.explainCardWrapper}
                >
                    <CategoryCard
                        title="Explain Code"
                        subtitle="Understand any code, step-by-step."
                        iconComponent={
                            <View style={[styles.iconCircle, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.15)' : '#3B82F610' }]}>
                                <FontAwesome
                                    name="lightbulb"
                                    size={moderateScale(20)}
                                    color={themeColors.primary}
                                />
                            </View>
                        }
                        isActive={selectedCategory === 'Explain'}
                        horizontalLayout={true}
                        fullWidth={true}
                        themeColors={themeColors}
                        isDark={isDark}
                        styles={styles}
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.suggestedPromptsContainer}>
                <Text style={[styles.suggestedPromptsTitle, { color: themeColors.text.primary }]}>Suggested Prompts</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.promptsRow}
                    style={styles.promptsScrollView}
                >
                    <TouchableOpacity
                        style={[styles.promptButton, { backgroundColor: themeColors.background.secondary, borderColor: themeColors.border.light }]}
                        onPress={() => onPromptPress('Explain this code')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.promptButtonText, { color: themeColors.text.primary }]}>Explain this code</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.promptButton, { backgroundColor: themeColors.background.secondary, borderColor: themeColors.border.light }]}
                        onPress={() => onPromptPress('Fix my bug')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.promptButtonText, { color: themeColors.text.primary }]}>Fix my bug</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.promptButton, { backgroundColor: themeColors.background.secondary, borderColor: themeColors.border.light }]}
                        onPress={() => onPromptPress('Refactor this')}
                        activeOpacity={0.7}
                    >
                        <Text style={[styles.promptButtonText, { color: themeColors.text.primary }]}>Refactor this</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            <View style={styles.sampleTasksContainer}>
                <Text style={[styles.sampleTasksTitle, { color: themeColors.text.primary }]}>Sample Tasks</Text>

                <CodeSampleCard
                    title="Convert my logic into Python code"
                    code={`def factorial(n):
  if n == 0:
    return 1
  else:
    return n * factorial(n-1)`}
                    onTry={() => onSampleCode(
                        `def factorial(n):
  if n == 0:
    return 1
  else:
    return n * factorial(n-1)`,
                        'Convert my logic into Python code'
                    )}
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                />

                <CodeSampleCard
                    title="Optimise this inefficient code"
                    code={`let numbers = [1, 2, 3, 4, 5];
let squared = [];
for(let i=0; i<numbers.length...`}
                    onTry={() => onSampleCode(
                        `let numbers = [1, 2, 3, 4, 5];
let squared = [];
for(let i=0; i<numbers.length; i++) {
  squared.push(numbers[i] * numbers[i]);
}`,
                        'Optimise this inefficient code'
                    )}
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                />

                <CodeSampleCard
                    title="Generate a unit test for a function"
                    code={`import unittest
class TestFactorial (unittest...`}
                    onTry={() => onSampleCode(
                        `import unittest

def factorial(n):
  if n == 0:
    return 1
  else:
    return n * factorial(n-1)

class TestFactorial(unittest.TestCase):
  def test_factorial_zero(self):
    self.assertEqual(factorial(0), 1)`,
                        'Generate a unit test for a function'
                    )}
                    themeColors={themeColors}
                    isDark={isDark}
                    styles={styles}
                />
            </View>

            <View style={styles.footer}>
                <Text style={[styles.footerText, { color: themeColors.text.tertiary }]}>
                    Or paste your code directly in the chat.
                </Text>
            </View>
        </>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyStateHeader: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 20,
        alignItems: 'center',
        backgroundColor: '#E5E9F7',
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        marginBottom: 12,
        overflow: 'hidden',
    },
    iconGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconInner: {
        width: 48,
        height: 48,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#3B82F6',
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 6,
        textAlign: 'center',
        fontFamily: typography.fontFamily.bold,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        paddingHorizontal: 40,
        lineHeight: 20,
        fontFamily: typography.fontFamily.regular,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: spacing.lg,
        justifyContent: 'space-between',
    },
    categoryCard: {
        width: (moderateScale(SCREEN_WIDTH) - spacing.lg * 2 - spacing.md) / 2,
        backgroundColor: themeColors.white,
        borderRadius: borderRadius.xl,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: themeColors.border.light,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    categoryCardActive: {
        borderColor: '#8B5CF6',
        backgroundColor: '#F9FAFB',
        borderWidth: 2,
    },
    categoryCardFullWidth: {
        width: '100%',
    },
    categoryCardContent: {
        alignItems: 'flex-start',
    },
    categoryCardContentHorizontal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    categoryIconContainer: {
        marginBottom: spacing.sm,
    },
    categoryIconContainerHorizontal: {
        marginBottom: 0,
    },
    iconCircle: {
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(20),
        backgroundColor: '#3B82F610',
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryTextContainer: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        marginBottom: 2,
        fontFamily: typography.fontFamily.bold,
    },
    categoryTitleActive: {
        color: '#8B5CF6',
        fontWeight: '700',
    },
    categorySubtitle: {
        fontSize: typography.fontSize.xs,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
    },
    categorySubtitleActive: {
        color: '#7C3AED',
    },
    explainCardWrapper: {
        width: '100%',
    },
    suggestedPromptsContainer: {
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.xl,
    },
    suggestedPromptsTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        marginBottom: spacing.md,
        fontFamily: typography.fontFamily.bold,
    },
    promptsScrollView: {
        marginHorizontal: -spacing.lg,
        paddingHorizontal: spacing.lg,
    },
    promptsRow: {
        gap: spacing.sm,
        paddingRight: spacing.lg,
    },
    promptButton: {
        backgroundColor: '#F3F4F6',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    promptButtonText: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.medium,
    },
    sampleTasksContainer: {
        paddingHorizontal: spacing.lg,
    },
    sampleTasksTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        marginBottom: spacing.md,
        fontFamily: typography.fontFamily.bold,
    },
    codeSampleCard: {
        backgroundColor: themeColors.white,
        borderRadius: borderRadius.xl,
        padding: spacing.md,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    codeSampleTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semiBold,
        color: themeColors.text.primary,
        marginBottom: spacing.sm,
        fontFamily: typography.fontFamily.semiBold,
    },
    codeBlock: {
        backgroundColor: '#1F2937',
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    codeText: {
        fontSize: typography.fontSize.xs,
        color: '#10B981',
        fontFamily: 'monospace',
    },
    tryButton: {
        backgroundColor: '#F3F4F6',
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
    },
    tryButtonText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: '#374151',
        fontFamily: typography.fontFamily.bold,
    },
    footer: {
        alignItems: 'center',
        marginTop: spacing.md,
        marginBottom: spacing.md,
    },
    footerText: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.tertiary,
        fontFamily: typography.fontFamily.regular,
    },
});

export default CodeHelperEmptyState;
