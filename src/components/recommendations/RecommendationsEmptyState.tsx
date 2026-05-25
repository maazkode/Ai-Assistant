import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { CategoryCard } from './CategoryCard';
import { typography, spacing } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';

interface RecommendationsEmptyStateProps {
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
}

const RecommendationsEmptyState: React.FC<RecommendationsEmptyStateProps> = ({
    selectedCategory,
    onSelectCategory,
}) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);

    return (
        <>
            {/* Empty State Header */}
            <View style={styles.emptyStateHeader}>
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>Get Personalized</Text>
                    <View style={styles.titleRow}>
                        <Text style={styles.title}>Recommendations</Text>
                        <View style={styles.sparkleContainer}>
                            <Text style={styles.sparkle}>✨</Text>
                        </View>
                    </View>
                </View>
                <Text style={styles.subtitle}>
                    Tell me what you like — I'll suggest what you'll love.
                </Text>
            </View>

            {/* Category Selection Header */}
            <View style={styles.categorySelectionHeader}>
                <Text style={styles.categorySelectionTitle}>What are you looking for?</Text>
                <Text style={styles.categorySelectionSubtitle}>Select a category to get started</Text>
            </View>

            {/* Category Grid */}
            <View style={styles.categoryGrid}>
                {/* Movies & Shows */}
                <TouchableOpacity
                    onPress={() => onSelectCategory('Movies')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Movies & Shows"
                        subtitle="Find your next binge-watch."
                        isActive={selectedCategory === 'Movies'}
                        iconComponent={
                            <View style={styles.popcornContainer}>
                                <View style={styles.popcornBucket}>
                                    <View style={[styles.popcornStripe, { top: 8 }]} />
                                    <View style={[styles.popcornStripe, { top: 16 }]} />
                                    <View style={[styles.popcornStripe, { top: 24 }]} />
                                    <View style={styles.popcornContent}>
                                        <Text style={styles.popcornEmoji}>🍿</Text>
                                    </View>
                                </View>
                            </View>
                        }
                    />
                </TouchableOpacity>

                {/* Books */}
                <TouchableOpacity
                    onPress={() => onSelectCategory('Books')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Books"
                        subtitle="Discover new worlds."
                        isActive={selectedCategory === 'Books'}
                        iconComponent={
                            <View style={styles.booksContainer}>
                                <View style={[styles.book, styles.book1]} />
                                <View style={[styles.book, styles.book2]} />
                                <View style={[styles.book, styles.book3]} />
                            </View>
                        }
                    />
                </TouchableOpacity>

                {/* Music */}
                <TouchableOpacity
                    onPress={() => onSelectCategory('Music')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Music"
                        subtitle="Tune into new artists."
                        isActive={selectedCategory === 'Music'}
                        iconComponent={<Text style={styles.musicEmoji}>🎵</Text>}
                    />
                </TouchableOpacity>

                {/* Food & Restaurants */}
                <TouchableOpacity
                    onPress={() => onSelectCategory('Food')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Food & Restaurants"
                        subtitle="Explore local eats."
                        isActive={selectedCategory === 'Food'}
                        iconComponent={<Text style={styles.hamburgerEmoji}>🍔</Text>}
                    />
                </TouchableOpacity>

                {/* Travel Destinations */}
                <TouchableOpacity
                    onPress={() => onSelectCategory('Travel')}
                    activeOpacity={0.7}
                >
                    <CategoryCard
                        title="Travel Destinations"
                        subtitle="Plan your next getaway."
                        isActive={selectedCategory === 'Travel'}
                        iconComponent={<Text style={styles.planeEmoji}>✈️</Text>}
                    />
                </TouchableOpacity>
            </View>

            {/* Illustration Section */}
            <View style={styles.illustrationContainer}>
                <Image
                    source={require('../../../assets/images/robot_recom.png')}
                    style={styles.illustrationImage}
                    resizeMode="contain"
                />
            </View>
        </>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    emptyStateHeader: {
        paddingHorizontal: moderateScale(24),
        paddingTop: moderateScale(32),
        paddingBottom: moderateScale(24),
        alignItems: 'center',
    },
    titleContainer: {
        marginBottom: moderateScale(12),
        alignItems: 'center',
    },
    title: {
        fontSize: scaleFont(32),
        fontWeight: '700',
        color: themeColors.text.primary,
        lineHeight: scaleFont(40),
        fontFamily: typography.fontFamily.bold,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sparkleContainer: {
        marginLeft: moderateScale(8),
    },
    sparkle: {
        fontSize: scaleFont(20),
    },
    subtitle: {
        fontSize: scaleFont(16),
        color: themeColors.text.secondary,
        lineHeight: scaleFont(24),
        marginTop: moderateScale(4),
        textAlign: 'center',
        fontFamily: typography.fontFamily.regular,
    },
    categorySelectionHeader: {
        paddingHorizontal: moderateScale(24),
        paddingTop: moderateScale(8),
        paddingBottom: moderateScale(16),
        alignItems: 'center',
    },
    categorySelectionTitle: {
        fontSize: scaleFont(20),
        fontWeight: '700',
        color: themeColors.text.primary,
        marginBottom: moderateScale(4),
        textAlign: 'center',
        fontFamily: typography.fontFamily.bold,
    },
    categorySelectionSubtitle: {
        fontSize: scaleFont(14),
        color: themeColors.text.secondary,
        textAlign: 'center',
        fontFamily: typography.fontFamily.regular,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: moderateScale(32),
        justifyContent: 'space-between',
    },
    popcornContainer: {
        width: scale(40),
        height: scale(40),
        justifyContent: 'center',
        alignItems: 'center',
    },
    popcornBucket: {
        width: scale(28),
        height: scale(34),
        backgroundColor: '#DC2626',
        borderRadius: moderateScale(3),
        position: 'relative',
        overflow: 'hidden',
    },
    popcornStripe: {
        position: 'absolute',
        width: '100%',
        height: scale(1.5),
        backgroundColor: '#FFFFFF',
        left: 0,
    },
    popcornContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: moderateScale(6),
    },
    popcornEmoji: {
        fontSize: scaleFont(18),
    },
    booksContainer: {
        width: scale(40),
        height: scale(40),
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: moderateScale(2),
    },
    book: {
        width: scale(8),
        borderRadius: moderateScale(1),
    },
    book1: {
        height: scale(28),
        backgroundColor: '#DC2626',
    },
    book2: {
        height: scale(24),
        backgroundColor: '#2563EB',
    },
    book3: {
        height: scale(20),
        backgroundColor: '#10B981',
    },
    musicEmoji: {
        fontSize: scaleFont(24),
    },
    hamburgerEmoji: {
        fontSize: scaleFont(24),
    },
    planeEmoji: {
        fontSize: scaleFont(24),
    },
    illustrationContainer: {
        width: '100%',
        height: scale(250),
        marginBottom: moderateScale(24),
        alignItems: 'center',
        justifyContent: 'center',
    },
    illustrationImage: {
        width: '100%',
        height: scale(300),
    },
});

export default RecommendationsEmptyState;
