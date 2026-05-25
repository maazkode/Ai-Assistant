import { handleError } from '../utils/errorHandler';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Linking,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RecommendationDetailScreenProps } from '../navigation/types';
import { typography, spacing, borderRadius } from '../theme';
import { moderateScale } from '../utils/responsive';
import { useTheme } from '../context/ThemeContext';
import type { Recommendation } from '../types/chat';
import firebaseService from '../services/firebase.service';
import unsplashService from '../services/unsplash.service';
import { getRecommendationKeyword } from '../utils/imageUtils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const RecommendationDetailScreen: React.FC<RecommendationDetailScreenProps> = ({ route }) => {
  const navigation = useNavigation<any>();
  const { colors: themeColors, isDark } = useTheme();
  const styles = createStyles(themeColors, isDark);

  // Safe extraction of params
  const recommendation = route?.params?.recommendation;
  const type = route?.params?.type;

  const [isFavorite, setIsFavorite] = useState(false);
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [fetchedImageUrl, setFetchedImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [relatedItems, setRelatedItems] = useState<Recommendation[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  // Return empty or error view if recommendation is missing
  if (!recommendation) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: themeColors.text.primary }}>Recommendation not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
            <Text style={{ color: themeColors.primary }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleBack = () => {
    navigation.goBack();
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  const handleShare = () => {
    // Handle share functionality
    console.log('Share:', recommendation.title);
  };

  const handleWatchTrailer = () => {
    const url = recommendation.trailerUrl || recommendation.youtube;
    if (url) {
      console.log('Opening YouTube URL:', url);
      Linking.openURL(url).catch(err => {
        console.log('Error opening YouTube URL:', err);
        // Try to open in browser if direct link fails
        if (url && !url.startsWith('http')) {
          Linking.openURL(`https://www.youtube.com/watch?v=${url}`).catch(err2 => {
            handleError(err2, { silent: true });
          });
        }
      });
    } else {
      console.log('No YouTube URL available for this recipe');
    }
  };

  const handleFindStreaming = () => {
    // Handle find streaming options
    console.log('Find streaming options for:', recommendation.title);
  };

  const handleAddToWatchlist = () => {
    // Handle add to watchlist
    console.log('Add to watchlist:', recommendation.title);
  };

  const handleBackToChat = () => {
    // Simply go back to the previous screen (recommendations chat)
    navigation.goBack();
  };

  const handleMoreRecommendations = () => {
    // Navigate to Recommendations screen to request more recommendations
    // This ensures the user can immediately start a new recommendation request
    navigation.navigate('Recommendations' as never);
  };

  // Fetch related items when screen loads (for food recommendations)
  useEffect(() => {
    const fetchRelatedItems = async () => {
      if (type === 'food' && (recommendation.category || recommendation.cuisine)) {
        setLoadingRelated(true);
        try {
          // Use category or cuisine to find related recipes
          const searchTerm = recommendation.category && recommendation.category !== 'Food'
            ? recommendation.category
            : recommendation.cuisine || 'Vegetarian';

          // Fetch related recipes using the recommendations API
          const response = await firebaseService.sendRecommendationsMessage(
            `Show me ${searchTerm} recipes`,
            [],
            'Food'
          );

          if (response.recommendations && response.recommendations.length > 0) {
            // Filter out the current recipe and limit to 4 items
            const filtered = response.recommendations
              .filter((rec: Recommendation) => rec.title !== recommendation.title)
              .slice(0, 4);
            setRelatedItems(filtered);
          }
        } catch (error) {
          handleError(error, {
            title: 'Could Not Load Related Recipes',
            message: 'We had trouble fetching related recipes. Please try again later.',
          });
        } finally {
          setLoadingRelated(false);
        }
      }
    };

    fetchRelatedItems();
  }, [type, recommendation.category, recommendation.cuisine, recommendation.title]);

  // Handle image loading (provided vs Unsplash)
  useEffect(() => {
    const loadImage = async () => {
      // Determine if we already have a direct image URL
      let providedUrl = '';
      if (type === 'movies') {
        providedUrl = (recommendation.posterUrl || recommendation.imageUrl) ?? '';
      } else if (type === 'books') {
        providedUrl = (recommendation.coverUrl || recommendation.imageUrl) ?? '';
      } else if (type === 'music') {
        providedUrl = (recommendation.imageUrl) ?? '';
      } else if (type === 'food') {
        providedUrl = (recommendation.imageUrl || recommendation.image) ?? '';
      } else {
        providedUrl = (recommendation.imageUrl || recommendation.image) ?? '';
      }

      // If we have a valid direct URL, use it immediately
      if (providedUrl && providedUrl.startsWith('http')) {
        setFetchedImageUrl(providedUrl);
        return;
      }

      // Fallback to Unsplash Official API
      setLoadingImage(true);
      const keyword = getRecommendationKeyword(recommendation, type);
      const url = await unsplashService.getImageByKeyword(keyword);
      setFetchedImageUrl(url);
      setLoadingImage(false);
    };

    loadImage();
  }, [recommendation, type]);


  // Get banner image from state
  const getBannerImage = () => {
    return fetchedImageUrl;
  };

  // Format synopsis/description - use longer description for food
  const getSynopsis = () => {
    if (type === 'movies') {
      return recommendation.description || 'No description available.';
    } else if (type === 'books') {
      return recommendation.description || 'No description available.';
    } else if (type === 'music') {
      return recommendation.description || `A great track by ${recommendation.artist || 'Unknown Artist'}.`;
    } else if (type === 'food') {
      // For food, prefer fullInstructions or longer description
      // Use first 400 chars of fullInstructions if available, otherwise use description
      if (recommendation.fullInstructions) {
        const fullText = recommendation.fullInstructions;
        // Use first 400 chars for description preview
        return fullText.length > 400 ? fullText.substring(0, 400) + '...' : fullText;
      }
      return recommendation.description || recommendation.instructions || 'No description available.';
    }
    return recommendation.description || 'No description available.';
  };

  const synopsis = getSynopsis();
  // For food, show longer description (300 chars), for others use 150
  const maxLength = type === 'food' ? 300 : 150;
  const shortSynopsis = synopsis.length > maxLength ? synopsis.substring(0, maxLength) + '...' : synopsis;
  const displaySynopsis = synopsisExpanded ? synopsis : shortSynopsis;

  // Get genre tags
  const getGenreTags = () => {
    if (type === 'food') {
      // For food, use category and tags from TheMealDB
      const tags = [];
      if (recommendation.category && recommendation.category !== 'Food') {
        tags.push(recommendation.category);
      }
      // Add tags if available (from TheMealDB strTags)
      if (recommendation.tags && Array.isArray(recommendation.tags)) {
        tags.push(...recommendation.tags.filter((tag: string) => tag && tag.trim()));
      } else if (recommendation.tags && typeof recommendation.tags === 'string') {
        tags.push(...recommendation.tags.split(',').map((t: string) => t.trim()).filter(Boolean));
      }
      return tags;
    }
    if (recommendation.genre) {
      return recommendation.genre.split(',').map((g: string) => g.trim()).filter(Boolean);
    }
    return [];
  };

  const genreTags = getGenreTags();

  // Get stats based on type
  const getStats = () => {
    const stats: any = {};

    if (recommendation.rating) stats.rating = recommendation.rating;

    if (type === 'movies') {
      if (recommendation.duration) stats.duration = recommendation.duration;
      if (recommendation.rated) stats.rated = recommendation.rated;
    } else if (type === 'books') {
      if (recommendation.pages) stats.pages = recommendation.pages;
      if (recommendation.year) stats.year = recommendation.year;
    } else if (type === 'music') {
      if (recommendation.duration) stats.duration = recommendation.duration;
      if (recommendation.album) stats.album = recommendation.album;
    } else if (type === 'food') {
      if (recommendation.time) stats.time = recommendation.time;
      if (recommendation.servings) stats.servings = recommendation.servings;
    }

    return Object.keys(stats).length > 0 ? stats : null;
  };

  const stats = getStats();

  // Determine if any action button will be rendered
  const hasActions = (recommendation.trailerUrl || recommendation.youtube) ||
    (type === 'movies') ||
    true; // Add to watchlist is always shown currently, but let's be safe

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background.primary}
      />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
          <FontAwesome
            name="arrow-left"
            size={moderateScale(20)}
            color={themeColors.text.primary}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Recommendation Details</Text>

        {/* Spacer to balance the back button */}
        <View style={styles.headerButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Image Card */}
        <View style={styles.bannerCard}>
          {/* Banner Title & Info Section - Moved above image for better structure */}
          <View style={styles.titleContainer}>
            <Text style={styles.titleText}>{recommendation.title}</Text>
            {type === 'movies' && !!recommendation.year && (
              <Text style={styles.subtitleText}>
                {recommendation.year} {recommendation.director ? `| Directed by ${recommendation.director}` : ''}
              </Text>
            )}
            {type === 'books' && recommendation.author && (
              <Text style={styles.subtitleText}>
                {recommendation.year || ''} {recommendation.year ? '|' : ''} by {recommendation.author}
              </Text>
            )}
            {type === 'music' && recommendation.artist && (
              <Text style={styles.subtitleText}>
                by {recommendation.artist} {recommendation.album ? `| ${recommendation.album}` : ''}
              </Text>
            )}
            {type === 'food' && (
              <Text style={styles.subtitleText}>
                {recommendation.cuisine || recommendation.area || ''}
                {recommendation.category && recommendation.category !== 'Food' && (recommendation.cuisine || recommendation.area)
                  ? ` | ${recommendation.category}`
                  : recommendation.category && recommendation.category !== 'Food'
                    ? recommendation.category
                    : ''}
              </Text>
            )}
          </View>

          {/* Banner Image - Only show if URL exists */}
          {fetchedImageUrl ? (
            <View style={styles.bannerImageContainer}>
              <Image
                source={{ uri: fetchedImageUrl }}
                style={styles.bannerImage}
                resizeMode="cover"
              />
            </View>
          ) : null}

          {/* Stats Row - Only show if stats exist */}
          {stats && (
            <View style={styles.statsRow}>
              {stats.rating && (
                <View style={styles.statItem}>
                  <FontAwesome name="star" size={moderateScale(16)} color="#FBBF24" />
                  <Text style={styles.statLabel}>Rating</Text>
                  <Text style={styles.statValue}>{stats.rating}</Text>
                </View>
              )}
              {!!(stats.duration || stats.pages || stats.time) && (
                <View style={styles.statItem}>
                  <FontAwesome name="clock" size={moderateScale(16)} color={themeColors.text.secondary} />
                  <Text style={styles.statLabel}>
                    {type === 'movies' ? 'Duration' : type === 'books' ? 'Pages' : type === 'music' ? 'Duration' : 'Time'}
                  </Text>
                  <Text style={styles.statValue}>
                    {stats.duration || stats.pages || stats.time}
                  </Text>
                </View>
              )}
              {!!(stats.rated || stats.year || stats.album || stats.servings) && (
                <View style={styles.statItem}>
                  <FontAwesome name="tag" size={moderateScale(16)} color={themeColors.text.secondary} />
                  <Text style={styles.statLabel}>
                    {type === 'movies' ? 'Rated' : type === 'books' ? 'Year' : type === 'music' ? 'Album' : 'Servings'}
                  </Text>
                  <Text style={styles.statValue}>
                    {stats.rated || stats.year || stats.album || stats.servings}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Genre Tags */}
          {genreTags.length > 0 && (
            <View style={styles.genreContainer}>
              {genreTags.map((genre: string, index: number) => (
                <View key={index} style={styles.genreTag}>
                  <Text style={styles.genreTagText}>{genre}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Synopsis/Description */}
          {synopsis.trim().length > 0 && (
            <View style={styles.synopsisContainer}>
              <Text style={styles.synopsisTitle}>
                {type === 'food' ? 'Description' : 'Synopsis'}
              </Text>
              <Text style={styles.synopsisText}>{displaySynopsis}</Text>
              {synopsis.length > maxLength && (
                <TouchableOpacity onPress={() => setSynopsisExpanded(!synopsisExpanded)}>
                  <Text style={styles.readMoreText}>
                    {synopsisExpanded ? 'Read less' : 'Read more'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Ingredients Section (Food only) */}
          {type === 'food' && recommendation.ingredients && recommendation.ingredients.length > 0 && (
            <View style={styles.ingredientsContainer}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.ingredientsList}>
                {recommendation.ingredients.map((ingredient: any, index: number) => (
                  <View key={index} style={styles.ingredientItem}>
                    <View style={styles.ingredientBullet} />
                    <Text style={styles.ingredientText}>
                      {ingredient.measure ? `${ingredient.measure} ` : ''}{ingredient.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Instructions Section (Food only) */}
          {type === 'food' && recommendation.fullInstructions && (
            <View style={styles.instructionsContainer}>
              <Text style={styles.sectionTitle}>Instructions</Text>
              <Text style={styles.instructionsText}>{recommendation.fullInstructions}</Text>
            </View>
          )}

          {/* Action Buttons - Only keep highly relevant actions */}
          {!!(recommendation.trailerUrl || recommendation.youtube) && (
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={type === 'food' ? styles.secondaryButton : styles.primaryButton}
                onPress={handleWatchTrailer}
                activeOpacity={0.8}
              >
                {type === 'food' ? (
                  <>
                    <FontAwesome name="play" size={moderateScale(16)} color="#8B5CF6" />
                    <Text style={styles.secondaryButtonText}>Watch Recipe Video</Text>
                  </>
                ) : (
                  <LinearGradient
                    colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.primaryButtonGradient}
                  >
                    <FontAwesome name="play" size={moderateScale(16)} color="#FFFFFF" />
                    <Text style={styles.primaryButtonText}>Watch Trailer</Text>
                  </LinearGradient>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* More Like This Section */}
        {type === 'food' && (relatedItems.length > 0 || loadingRelated) && (
          <View style={styles.moreLikeThisContainer}>
            <Text style={styles.sectionTitle}>More Like This</Text>
            {loadingRelated ? (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Loading related recipes...</Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.moreLikeThisScroll}
              >
                {relatedItems.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.similarCard}
                    onPress={() => {
                      navigation.replace('RecommendationDetail', {
                        recommendation: item,
                        type: 'food',
                      });
                    }}
                    activeOpacity={0.8}
                  >
                    {item.imageUrl || item.image ? (
                      <Image
                        source={{ uri: item.imageUrl || item.image }}
                        style={styles.similarImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.similarImagePlaceholder}>
                        <Text style={styles.similarPlaceholderText}>🍔</Text>
                      </View>
                    )}
                    <Text style={styles.similarTitle} numberOfLines={2}>{item.title}</Text>
                    {item.cuisine && (
                      <Text style={styles.similarSubtitle} numberOfLines={1}>{item.cuisine}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        {/* Want More Recommendations Card */}
        <View style={styles.moreRecommendationsCard}>
          <Text style={styles.moreRecommendationsTitle}>Want more recommendations?</Text>
          <View style={styles.moreRecommendationsButtons}>
            <TouchableOpacity
              style={styles.moreRecommendationsSecondaryButton}
              onPress={handleBackToChat}
              activeOpacity={0.8}
            >
              <Text style={styles.moreRecommendationsSecondaryText}>Back to chat</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.moreRecommendationsPrimaryButton}
              onPress={handleMoreRecommendations}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED', '#6D28D9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.moreRecommendationsPrimaryGradient}
              >
                <Text style={styles.moreRecommendationsPrimaryText}>Yes, please!</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (themeColors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: themeColors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.border.light,
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: moderateScale(16),
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
  },
  headerButton: {
    padding: spacing.xs,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bannerCard: {
    backgroundColor: themeColors.background.secondary,
    marginTop: spacing.md,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: themeColors.shadow.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  titleContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
  titleText: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.xs,
  },
  subtitleText: {
    fontSize: typography.fontSize.sm,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
  },
  bannerImageContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    borderRadius: 0, // Edge to edge within the card
    overflow: 'hidden',
    backgroundColor: themeColors.background.tertiary,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.border.light,
  },
  statItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
  },
  statValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semiBold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.semiBold,
  },
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  genreTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius['3xl'],
    backgroundColor: themeColors.background.tertiary,
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  genreTagText: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.medium,
  },
  synopsisContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.border.light,
  },
  synopsisTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.sm,
  },
  synopsisText: {
    fontSize: typography.fontSize.base,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.base * 1.5,
  },
  readMoreText: {
    fontSize: typography.fontSize.sm,
    color: '#8B5CF6',
    fontFamily: typography.fontFamily.medium,
    marginTop: spacing.xs,
  },
  // Ingredients Section (Food)
  ingredientsContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.border.light,
  },
  ingredientsList: {
    gap: spacing.sm,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  ingredientBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8B5CF6',
    marginTop: 8,
  },
  ingredientText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.base * 1.5,
  },
  // Instructions Section (Food)
  instructionsContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: themeColors.border.light,
  },
  instructionsText: {
    fontSize: typography.fontSize.base,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.regular,
    lineHeight: typography.fontSize.base * 1.6,
  },
  actionsContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  primaryButton: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  primaryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semiBold,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.semiBold,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: '#8B5CF6',
    backgroundColor: themeColors.background.secondary,
    gap: spacing.sm,
  },
  secondaryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semiBold,
    color: '#8B5CF6',
    fontFamily: typography.fontFamily.semiBold,
  },
  moreLikeThisContainer: {
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.md,
  },
  moreLikeThisScroll: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  similarCard: {
    width: 120,
    marginRight: spacing.md,
  },
  similarImage: {
    width: 120,
    height: 180,
    borderRadius: borderRadius.md,
    backgroundColor: themeColors.background.tertiary,
  },
  similarImagePlaceholder: {
    width: 120,
    height: 180,
    backgroundColor: themeColors.background.tertiary,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  similarPlaceholderText: {
    fontSize: 48,
  },
  similarTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
    marginTop: spacing.xs,
  },
  similarSubtitle: {
    fontSize: typography.fontSize.xs,
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
  },
  loadingContainer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    color: themeColors.text.secondary,
    fontFamily: typography.fontFamily.regular,
  },
  noRelatedContainer: {
    padding: spacing.lg,
  },
  noRelatedText: {
    color: themeColors.text.tertiary,
    fontFamily: typography.fontFamily.regular,
  },
  moreRecommendationsCard: {
    marginTop: spacing.xl,
    padding: spacing.xl,
    backgroundColor: themeColors.background.secondary,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: themeColors.border.light,
  },
  moreRecommendationsTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.bold,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  moreRecommendationsButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  moreRecommendationsSecondaryButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: themeColors.border.light,
    backgroundColor: themeColors.background.primary,
    alignItems: 'center',
  },
  moreRecommendationsSecondaryText: {
    fontSize: typography.fontSize.sm,
    color: themeColors.text.primary,
    fontFamily: typography.fontFamily.medium,
  },
  moreRecommendationsPrimaryButton: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  moreRecommendationsPrimaryGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  moreRecommendationsPrimaryText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.bold,
  },
});

export default RecommendationDetailScreen;
