import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { useNavigation } from '@react-navigation/native';
import { typography, spacing, borderRadius } from '../../theme';
import { scale, moderateScale, scaleFont } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import { ROUTES } from '../../navigation/routes';
import type { Recommendation } from '../../types/chat';
import unsplashService from '../../services/unsplash.service';
import liveRecommendationService from '../../services/liveRecommendationService';
import { getRecommendationKeyword, getValidImageUrl, getCategoryFallbackImage } from '../../utils/imageUtils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface RecommendationCardProps {
    recommendation: Recommendation;
    type: string;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation, type }) => {
    if (!recommendation || !recommendation.title) return null;

    const navigation = useNavigation<any>();
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const [fetchedImageUrl, setFetchedImageUrl] = useState<string | null>(null);

    useEffect(() => {
        const loadImage = async () => {
            // 1. High-Priority specific API searches (Prioritizes real posters/metadata)
            try {
                if (type === 'movies' && recommendation.title) {
                    const results = await liveRecommendationService.fetchLiveMovies(recommendation.title);
                    if (results && results.length > 0 && results[0].image) {
                        setFetchedImageUrl(results[0].image);
                        return;
                    }
                }

                if (type === 'books' && recommendation.title) {
                    const results = await liveRecommendationService.fetchLiveBooks(recommendation.title);
                    if (results && results.length > 0 && results[0].image) {
                        setFetchedImageUrl(results[0].image);
                        return;
                    }
                }

                if (type === 'music' && recommendation.title) {
                    const results = await liveRecommendationService.fetchLiveMusic(recommendation.title);
                    if (results && results.length > 0 && results[0].image) {
                        setFetchedImageUrl(results[0].image);
                        return;
                    }
                }

                if (type === 'food' && recommendation.title) {
                    const results = await liveRecommendationService.fetchLiveFood(recommendation.title);
                    if (results && results.length > 0 && results[0].image) {
                        setFetchedImageUrl(results[0].image);
                        return;
                    }
                }

                if (type === 'travel' && recommendation.title) {
                    // For Travel, Unsplash is our primary "Live API" to get high-res destination photos
                    const url = await unsplashService.getImageByKeyword(`${recommendation.title},scenery,landscape`);
                    if (url) {
                        setFetchedImageUrl(url);
                        return;
                    }
                }
            } catch (err) {
                console.log('Error in Priority 1 API fetch:', err);
            }

            // 2. Extract and validate direct URL from AI response (Filtered for SVGs)
            const finalRawUrl = recommendation.image || 
                         recommendation.imageUrl || 
                         recommendation.posterUrl || 
                         recommendation.coverUrl;
            
            const validUrl = getValidImageUrl(finalRawUrl);
            if (validUrl) {
                setFetchedImageUrl(validUrl);
                return;
            }

            // 3. Fallback to Unsplash API if no valid URL found
            try {
                const keyword = getRecommendationKeyword(recommendation, type);
                const url = await unsplashService.getImageByKeyword(keyword);
                
                if (url) {
                    setFetchedImageUrl(url);
                } else {
                    throw new Error('No image found from Unsplash search');
                }
            } catch (error) {
                console.log('Thumbnail resolution failed, using category fallback:', error);
                // Final safety fallback: A high-quality generic image based on category helper
                setFetchedImageUrl(getCategoryFallbackImage(type));
            }
        };

        loadImage();
    }, [recommendation, type]);

    const handleMoreDetails = () => {
        navigation.navigate(ROUTES.RECOMMENDATION_DETAIL, {
            recommendation,
            type,
        });
    };

    const getButtonText = () => {
        if (type === 'food') return 'View Recipe';
        if (type === 'travel' || type === 'movies') return 'View Details';
        return 'More Details';
    };

    const renderImage = (imageUrl: string | null, placeholderEmoji: string, containerStyle: any, imageStyle: any, placeholderStyle: any, textStyle: any) => {
        if (imageUrl) {
            return (
                <View style={containerStyle}>
                    <Image source={{ uri: imageUrl }} style={imageStyle} resizeMode="cover" />
                </View>
            );
        }
        return (
            <View style={[containerStyle, placeholderStyle]}>
                <Text style={textStyle}>{placeholderEmoji}</Text>
            </View>
        );
    };

    const renderActionButton = (customStyle?: any) => (
        <TouchableOpacity 
            style={[styles.actionButton, customStyle]} 
            onPress={handleMoreDetails} 
            activeOpacity={0.8}
        >
            <LinearGradient 
                colors={['#8B5CF6', '#7C3AED', '#6D28D9']} 
                start={{ x: 0, y: 0 }} 
                end={{ x: 1, y: 0 }} 
                style={styles.actionButtonGradient}
            >
                <Text style={styles.actionButtonText}>{getButtonText()}</Text>
            </LinearGradient>
        </TouchableOpacity>
    );

    if (type === 'movies') {
        return (
            <View style={styles.recommendationCard}>
                {renderImage(fetchedImageUrl, '🎬', styles.moviePosterContainer, styles.moviePoster, styles.moviePosterPlaceholder, styles.posterPlaceholderText)}
                <View style={styles.recommendationCardContent}>
                    <Text style={styles.recommendationTitle} numberOfLines={1}>{recommendation.title}</Text>
                    <Text style={styles.recommendationGenre} numberOfLines={1}>{recommendation.genre || 'Movie'}</Text>
                    {renderActionButton()}
                </View>
            </View>
        );
    }

    if (type === 'books') {
        return (
            <View style={styles.recommendationCard}>
                {renderImage(fetchedImageUrl, '📚', styles.bookCoverContainer, styles.bookCover, styles.bookCoverPlaceholder, styles.bookCoverPlaceholderText)}
                <View style={styles.recommendationCardContent}>
                    <Text style={styles.recommendationTitle} numberOfLines={2}>{recommendation.title}</Text>
                    {recommendation.author && <Text style={styles.recommendationAuthor} numberOfLines={1}>by {recommendation.author}</Text>}
                    {renderActionButton()}
                </View>
            </View>
        );
    }

    if (type === 'music') {
        return (
            <View style={styles.recommendationCard}>
                {renderImage(fetchedImageUrl, '🎵', styles.musicCoverContainer, styles.musicCover, styles.musicCoverPlaceholder, styles.musicCoverPlaceholderText)}
                <View style={styles.recommendationCardContent}>
                    <Text style={styles.recommendationTitle} numberOfLines={2}>{recommendation.title}</Text>
                    {recommendation.artist && <Text style={styles.recommendationAuthor} numberOfLines={1}>by {recommendation.artist}</Text>}
                    {renderActionButton()}
                </View>
            </View>
        );
    }

    if (type === 'food') {
        return (
            <View style={[styles.recommendationCard, { width: SCREEN_WIDTH - spacing.lg * 2 }]}>
                {renderImage(fetchedImageUrl, '🍔', styles.foodImageContainer, styles.foodImage, styles.foodImagePlaceholder, styles.foodImagePlaceholderText)}
                <View style={styles.recommendationCardContent}>
                    <Text style={styles.recommendationTitle} numberOfLines={2}>{recommendation.title}</Text>
                    <View style={styles.foodMetadata}>
                        {recommendation.cuisine && (
                            <View style={styles.foodMetadataItem}>
                                <FontAwesome name="utensils" size={12} color={themeColors.text.secondary} />
                                <Text style={styles.foodMetadataText}>{recommendation.cuisine}</Text>
                            </View>
                        )}
                        {recommendation.time && (
                            <View style={styles.foodMetadataItem}>
                                <FontAwesome name="clock" size={12} color={themeColors.text.secondary} />
                                <Text style={styles.foodMetadataText}>{recommendation.time}</Text>
                            </View>
                        )}
                    </View>
                    {renderActionButton({ alignSelf: 'flex-start', marginLeft: spacing.md, width: '50%' })}
                </View>
            </View>
        );
    }

    if (type === 'travel') {
        return (
            <View style={[styles.recommendationCard, { width: SCREEN_WIDTH - spacing.lg * 2 }]}>
                {renderImage(fetchedImageUrl, '✈️', styles.travelImageContainer, styles.travelImage, styles.travelImagePlaceholder, styles.travelImagePlaceholderText)}
                <View style={styles.recommendationCardContent}>
                    <Text style={styles.recommendationTitle} numberOfLines={2}>{recommendation.title}</Text>
                    {recommendation.description && <Text style={styles.recommendationDescription} numberOfLines={2}>{recommendation.description}</Text>}
                    {renderActionButton({ alignSelf: 'flex-start', marginLeft: spacing.md, width: '50%' })}
                </View>
            </View>
        );
    }

    return (
        <View style={styles.recommendationCard}>
            {fetchedImageUrl && (
                <View style={styles.genericImageContainer}>
                    <Image source={{ uri: fetchedImageUrl }} style={styles.genericImage} resizeMode="cover" />
                </View>
            )}
            <View style={styles.recommendationCardContent}>
                <Text style={styles.recommendationTitle} numberOfLines={2}>{recommendation.title}</Text>
                {recommendation.description && <Text style={styles.recommendationDescription} numberOfLines={2}>{recommendation.description}</Text>}
                {renderActionButton()}
            </View>
        </View>
    );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
    recommendationCard: {
        width: (SCREEN_WIDTH - spacing.lg * 2 - spacing.md) / 2,
        backgroundColor: themeColors.background.secondary,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: themeColors.border.light,
        shadowColor: themeColors.shadow.dark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: spacing.md,
        height: moderateScale(350),
    },
    moviePosterContainer: {
        width: '100%',
        height: scale(220),
        backgroundColor: themeColors.background.tertiary,
    },
    moviePoster: {
        width: '100%',
        height: '100%',
    },
    moviePosterPlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: themeColors.background.tertiary,
    },
    posterPlaceholderText: {
        fontSize: scaleFont(48),
    },
    bookCoverContainer: {
        width: '100%',
        height: scale(220),
        backgroundColor: themeColors.background.tertiary,
    },
    bookCover: {
        width: '100%',
        height: '100%',
    },
    bookCoverPlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: themeColors.background.tertiary,
    },
    bookCoverPlaceholderText: {
        fontSize: scaleFont(48),
    },
    recommendationAuthor: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        fontStyle: 'italic',
        paddingHorizontal: spacing.md,
        marginBottom: moderateScale(4),
    },
    musicCoverContainer: {
        width: '100%',
        height: scale(220),
        backgroundColor: themeColors.background.tertiary,
    },
    musicCover: {
        width: '100%',
        height: '100%',
    },
    musicCoverPlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: themeColors.background.tertiary,
    },
    musicCoverPlaceholderText: {
        fontSize: scaleFont(48),
    },
    foodImageContainer: {
        width: '100%',
        height: scale(220),
        backgroundColor: themeColors.background.tertiary,
    },
    foodImage: {
        width: '100%',
        height: '100%',
    },
    foodImagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: themeColors.background.tertiary,
    },
    foodImagePlaceholderText: {
        fontSize: scaleFont(48),
    },
    foodMetadata: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        marginTop: spacing.xs,
        marginBottom: spacing.xs,
        gap: spacing.sm,
    },
    foodMetadataItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    foodMetadataText: {
        fontSize: typography.fontSize.xs,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
    },
    travelImageContainer: {
        width: '100%',
        height: scale(220),
        backgroundColor: themeColors.background.tertiary,
    },
    travelImage: {
        width: '100%',
        height: '100%',
    },
    travelImagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: themeColors.background.tertiary,
    },
    travelImagePlaceholderText: {
        fontSize: scaleFont(48),
    },
    genericImageContainer: {
        width: '100%',
        height: scale(180),
        backgroundColor: themeColors.background.tertiary,
    },
    genericImage: {
        width: '100%',
        height: '100%',
    },
    recommendationCardContent: {
        paddingBottom: spacing.sm,
        flex: 1,
    },
    recommendationTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
        paddingHorizontal: spacing.md,
        paddingTop: spacing.sm,
        marginBottom: moderateScale(4),
    },
    recommendationGenre: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        paddingHorizontal: spacing.md,
        marginBottom: spacing.sm,
    },
    recommendationDescription: {
        fontSize: typography.fontSize.sm,
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.regular,
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
    },
    actionButton: {
        marginHorizontal: spacing.md,
        marginBottom: spacing.sm,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginTop: 'auto',
    },
    actionButtonGradient: {
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 38,
    },
    actionButtonText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semiBold,
        color: themeColors.white,
        fontFamily: typography.fontFamily.semiBold,
    },
});

export default RecommendationCard;
