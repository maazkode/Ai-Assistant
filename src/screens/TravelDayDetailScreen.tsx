import React, { useState, useRef, useEffect } from 'react';
import { handleError } from '../utils/errorHandler';
import unsplashService from '../services/unsplash.service';
import {
    View,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing } from '../theme';
import { scale, moderateScale, scaleFont } from '../utils/responsive';
import { SAFE_AREA_EDGES } from '../utils/safeArea';
import { useTheme } from '../context/ThemeContext';
import { StatusBar } from 'react-native';
import type { TravelDayDetailScreenProps } from '../navigation/types';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const TravelDayDetailScreen: React.FC<TravelDayDetailScreenProps> = ({ navigation, route }) => {
    const { colors: themeColors, isDark } = useTheme();
    const styles = createStyles(themeColors, isDark);
    const { dayData } = route.params;
    const scrollViewRef = useRef<ScrollView>(null);

    // Image state management
    const [headerImageError, setHeaderImageError] = useState(false);
    const [brokenActivityImages, setBrokenActivityImages] = useState<Record<string, boolean>>({});
    const [fallbackImages, setFallbackImages] = useState<Record<string, string>>({});
    const [itineraryData, setItineraryData] = useState(dayData);

    // Reset scroll to top when screen loads or dayData changes
    useEffect(() => {
        // Reset scroll to top after content is rendered
        setTimeout(() => {
            scrollViewRef.current?.scrollTo({ y: 0, animated: false });
        }, 50);

        // Attempt to fix broken/placeholder URLs on mount
        const fixBrokenImages = async () => {
            const newFallbacks: Record<string, string> = {};

            // Check header
            if (itineraryData.coverImage?.includes('photo-xxxxx') || !itineraryData.coverImage) {
                const searchKeyword = `${itineraryData.title} travel`;
                const realUrl = await unsplashService.getImageByKeyword(searchKeyword);
                if (realUrl) {
                    setItineraryData((prev: any) => ({ ...prev, coverImage: realUrl }));
                }
            }

            // Check activities
            const agenda = itineraryData.agenda || [];
            for (const item of agenda) {
                if (item.image?.includes('photo-xxxxx')) {
                    const activityKeyword = `${item.title} ${itineraryData.title}`;
                    const realUrl = await unsplashService.getImageByKeyword(activityKeyword);
                    if (realUrl) {
                        newFallbacks[item.title] = realUrl;
                    }
                }
            }

            if (Object.keys(newFallbacks).length > 0) {
                setFallbackImages(prev => ({ ...prev, ...newFallbacks }));
            }
        };

        fixBrokenImages();

    }, [itineraryData.day]);

    const title = itineraryData.title || 'Adventure Day';
    const subtitle = itineraryData.subtitle || 'Total duration: 8 hours • Walking 40%';
    const coverImage = itineraryData.coverImage;

    const isHeaderImageVisible = coverImage && coverImage.startsWith('http') && !headerImageError;

    const stats = dayData.stats || {
        locations: 5,
        transport: 'Car',
        travelers: '2 Travelers',
        budget: '$150 Budget',
        pace: 'Relaxed'
    };

    // Generate agenda from activities if agenda is not provided
    let agenda = itineraryData.agenda || [];
    if (agenda.length === 0 && itineraryData.activities && itineraryData.activities.length > 0) {
        // ... consistency logic
        itineraryData.activities.forEach((activity: any, index: number) => {
            // (keeping existing logic but using itineraryData)
            const isFood = activity.icon === 'utensils' ||
                activity.title?.toLowerCase().includes('restaurant') ||
                activity.title?.toLowerCase().includes('dining') ||
                activity.title?.toLowerCase().includes('lunch') ||
                activity.title?.toLowerCase().includes('dinner') ||
                activity.title?.toLowerCase().includes('food');

            agenda.push({
                time: activity.time || '09:00', // Simplify for fix
                title: activity.title,
                description: activity.description,
                location: activity.location,
                duration: activity.duration,
                type: isFood ? 'food' : undefined,
                image: activity.image || undefined
            });
        });
    }

    const renderAgendaItem = (item: any, index: number, isLast: boolean) => {
        if (item.isDrive) {
            return (
                <View key={index} style={styles.driveContainer}>
                    <View style={styles.timelineLine} />
                    <View style={styles.driveContent}>
                        <FontAwesome name="car" size={scale(12)} color="#6B7280" />
                        <Text style={styles.driveText}>{item.title}</Text>
                    </View>
                </View>
            );
        }

        return (
            <View key={index} style={styles.agendaItemContainer}>
                {/* Timeline */}
                <View style={styles.timelineContainer}>
                    <View style={[styles.timelineIconContainer, { backgroundColor: item.type === 'food' ? '#E0E7FF' : '#F3F4F6' }]}>
                        <FontAwesome
                            name={item.type === 'food' ? 'utensils' : 'location-dot'}
                            size={scale(12)}
                            color={item.type === 'food' ? '#6366F1' : '#6B7280'}
                        />
                    </View>
                    {!isLast && <View style={styles.timelineLine} />}
                </View>

                {/* Content */}
                <View style={styles.agendaContent}>
                    <Text style={styles.timeText}>{item.time}</Text>

                    <View style={styles.cardContainer}>
                        {(item.image || fallbackImages[item.title]) && !brokenActivityImages[item.title] && (
                            <Image
                                source={{ uri: fallbackImages[item.title] || item.image }}
                                style={styles.cardImage}
                                onError={() => {
                                    setBrokenActivityImages(prev => ({ ...prev, [item.title]: true }));
                                }}
                            />
                        )}
                        <View style={styles.cardBody}>
                            <Text style={styles.cardTitle}>{item.title}</Text>
                            {item.location && (
                                <Text style={styles.cardLocation}>{item.location}</Text>
                            )}
                            <Text style={styles.cardDescription}>{item.description}</Text>
                            {item.duration && (
                                <Text style={styles.cardDuration}>Duration: {item.duration}</Text>
                            )}
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar
                barStyle={isDark ? 'light-content' : 'dark-content'}
                backgroundColor={themeColors.background.primary}
            />
            <ScrollView ref={scrollViewRef} style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header Image */}
                <View style={styles.headerImageContainer}>
                    {isHeaderImageVisible ? (
                        <>
                            <Image
                                source={{ uri: coverImage }}
                                style={styles.headerImage}
                                onError={() => setHeaderImageError(true)}
                            />
                            <LinearGradient
                                colors={['rgba(0,0,0,0.6)', 'transparent', 'rgba(0,0,0,0.1)']}
                                style={styles.headerGradient}
                            />
                        </>
                    ) : (
                        <View style={styles.headerImagePlaceholder}>
                            <FontAwesome name="calendar" size={scale(48)} color="#9CA3AF" />
                        </View>
                    )}

                    {/* Header Actions */}
                    <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
                        <View style={styles.headerTopBar}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                                <FontAwesome name="arrow-left" size={scale(20)} color={isHeaderImageVisible ? "#FFFFFF" : themeColors.text.primary} />
                            </TouchableOpacity>
                            <Text style={[styles.headerTopTitle, !isHeaderImageVisible && styles.headerTopTitleDark]}>{itineraryData.day} – {title}</Text>
                            <View style={{ width: scale(40) }} />
                        </View>
                    </SafeAreaView>

                    <View style={styles.headerTextContainer}>
                        <Text style={[styles.headerTitle, !isHeaderImageVisible && styles.headerTitleDark]}>{title}</Text>
                        <Text style={[styles.headerSubtitle, !isHeaderImageVisible && styles.headerSubtitleDark]}>{subtitle}</Text>
                    </View>
                </View>

                {/* Hour-by-Hour Agenda */}
                <View style={styles.agendaSection}>
                    <Text style={styles.sectionTitle}>HOUR-BY-HOUR AGENDA</Text>
                    <View style={styles.agendaList}>
                        {agenda.length > 0 ? (
                            agenda.map((item: any, index: number) => renderAgendaItem(item, index, index === agenda.length - 1))
                        ) : (
                            <Text style={styles.emptyStateText}>No detailed agenda available for this day.</Text>
                        )}
                    </View>
                </View>


            </ScrollView>

        </View>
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
    headerImageContainer: {
        height: scale(300),
        width: '100%',
        position: 'relative',
    },
    headerImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    headerImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: themeColors.background.tertiary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: scale(100),
    },
    headerSafeArea: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    headerTopBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    headerTopTitle: {
        color: '#FFFFFF',
        fontSize: scaleFont(16),
        fontWeight: '600',
        fontFamily: typography.fontFamily.semiBold,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    headerTopTitleDark: {
        color: themeColors.text.primary,
        textShadowColor: 'transparent',
    },
    iconButton: {
        padding: spacing.xs,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: moderateScale(20),
    },
    headerTextContainer: {
        position: 'absolute',
        bottom: spacing.lg,
        left: spacing.lg,
        right: spacing.lg,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: scaleFont(28),
        fontWeight: '800',
        fontFamily: typography.fontFamily.bold,
        marginBottom: spacing.xs,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    headerTitleDark: {
        color: themeColors.text.primary,
        textShadowColor: 'transparent',
    },
    headerSubtitle: {
        color: '#FFFFFF',
        fontSize: scaleFont(14),
        fontWeight: '500',
        fontFamily: typography.fontFamily.medium,
        textShadowColor: 'rgba(0, 0, 0, 0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    headerSubtitleDark: {
        color: themeColors.text.secondary,
        textShadowColor: 'transparent',
    },
    agendaSection: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.lg,
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: scaleFont(12),
        color: themeColors.text.tertiary,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: spacing.md,
        fontFamily: typography.fontFamily.bold,
        textTransform: 'uppercase',
    },
    agendaList: {
        paddingLeft: spacing.md,
    },
    agendaItemContainer: {
        flexDirection: 'row',
        marginBottom: spacing.md,
    },
    timelineContainer: {
        width: scale(30),
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    timelineIconContainer: {
        width: scale(24),
        height: scale(24),
        borderRadius: moderateScale(12),
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: themeColors.border.light,
        marginVertical: spacing.xs,
    },
    agendaContent: {
        flex: 1,
    },
    timeText: {
        fontSize: scaleFont(12),
        color: themeColors.text.secondary,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.medium,
    },
    cardContainer: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    cardImage: {
        width: '100%',
        height: scale(120),
        backgroundColor: themeColors.background.tertiary,
    },
    cardBody: {
        padding: spacing.md,
    },
    cardTitle: {
        fontSize: scaleFont(16),
        fontWeight: '700',
        color: themeColors.text.primary,
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.bold,
    },
    cardLocation: {
        fontSize: scaleFont(12),
        color: '#6366F1',
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.medium,
    },
    cardDescription: {
        fontSize: scaleFont(13),
        color: themeColors.text.secondary,
        lineHeight: scaleFont(18),
        marginBottom: spacing.xs,
        fontFamily: typography.fontFamily.regular,
    },
    cardDuration: {
        fontSize: scaleFont(12),
        color: themeColors.text.tertiary,
        marginBottom: spacing.md,
        fontFamily: typography.fontFamily.regular,
    },

    driveContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
        paddingLeft: moderateScale(11), // Align with timeline line center
    },
    driveContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginLeft: spacing.lg,
    },
    driveText: {
        fontSize: scaleFont(12),
        color: themeColors.text.secondary,
        fontFamily: typography.fontFamily.medium,
    },
    emptyStateText: {
        fontSize: scaleFont(14),
        color: themeColors.text.tertiary,
        fontStyle: 'italic',
        marginTop: spacing.sm,
    },
    statsWrapper: {
        paddingHorizontal: spacing.lg,
        marginTop: scale(-30),
        marginBottom: spacing.md,
    },
    statsCard: {
        backgroundColor: themeColors.background.secondary,
        borderRadius: moderateScale(16),
        padding: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        borderWidth: 1,
        borderColor: themeColors.border.light,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        gap: spacing.xs / 2,
    },
    statValue: {
        fontSize: scaleFont(13),
        fontWeight: '700',
        color: themeColors.text.primary,
        fontFamily: typography.fontFamily.bold,
    },
    statLabel: {
        fontSize: scaleFont(10),
        color: themeColors.text.tertiary,
        fontFamily: typography.fontFamily.medium,
        textTransform: 'uppercase',
    },
    statDivider: {
        width: 1,
        height: scale(24),
        backgroundColor: themeColors.border.light,
    },
});

export default TravelDayDetailScreen;
