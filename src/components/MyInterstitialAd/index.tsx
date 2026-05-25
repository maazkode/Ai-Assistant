import React, { useEffect, useState } from 'react';
import {
  Modal,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Animated,
  Linking,
  StyleProp,
  ViewStyle,
  Platform,
} from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import analyticsService from '../../services/analytics.service';

const CLOSE_ICON = require('./AdsImages/CloseIcon.png');

interface AdStructure {
  imagePath: ImageSourcePropType | null;
  appLink: string | null;
  title: string;
}

// Inline the preloaded ads list to avoid Metro resolution issues on Windows.
const PRE_LOADED_BANNERS: AdStructure[] = [
  {
    imagePath: Platform.select({
      ios: require('./AdsImages/ios/AI_STORY.webp'),
      android: require('./AdsImages/android/NOVEL_HUB.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: 'https://apps.apple.com/app/ai-story-generator-novel-maker/id6538725679',
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.AI.Story.Maker.Novel.Generator.Creator.Writer.Builder',
    }) ?? null,
    title: 'ai_story_generator',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_COURSE_GEN.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.courseai.generator.creator.maker.online.syllabus',
    }) ?? null,
    title: 'ai_course_generator',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_COVER_LETTER.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.AI.CoverLetter.Generator.Creator.Builder.Maker.Writer',
    }) ?? null,
    title: 'ai_cover_letter',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_Quiz.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.ai.quiz.questions.generator.creator.maker.builder.writer',
    }) ?? null,
    title: 'ai_quiz_generator',
  },
  {
    imagePath: Platform.select({
      ios: require('./AdsImages/ios/AI_POEM.webp'),
      android: require('./AdsImages/android/AI_POEM.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: 'https://apps.apple.com/app/ai-story-generator-novel-maker/id6538725679',
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.ai.poem.generator.poetry.maker.builder.writer.creator',
    }) ?? null,
    title: 'ai_poem_generator',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_CODING.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.ai.coding.generator.code.creator.maker.writer.builder.assistant',
    }) ?? null,
    title: 'ai_coding_generator',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_INTERVIEW.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.ai.job.mock.interview.preparation.generator.maker.builder.creator',
    }) ?? null,
    title: 'ai_interview_preparation',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/AI_APPLICATION.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.ai.application.letter.creator.maker.writer.generator.builder',
    }) ?? null,
    title: 'ai_application_builder',
  },
  {
    imagePath: Platform.select({
      ios: null,
      android: require('./AdsImages/android/DIGITAL_COUNTER.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: null,
      android:
        'https://play.google.com/store/apps/details?id=com.ford9.digital.tally.counter.dhikr.tasbeeh',
    }) ?? null,
    title: 'digital_counter',
  },
  {
    imagePath: Platform.select({
      ios: require('./AdsImages/ios/AI_APPLICATIOn.webp'),
      android: require('./AdsImages/ios/AI_APPLICATIOn.webp'),
    }) ?? null,
    appLink: Platform.select({
      ios: 'https://apps.apple.com/us/app/ai-application-letter-maker/id6740485300',
      android: 'https://apps.apple.com/app/ai-story-generator-novel-maker/id6538725679',
    }) ?? null,
    title: 'ai_application_ios',
  },
];

interface MyInterstitialAdProps {
  modalVisible: boolean;
  onClose: () => void;
}

interface InlinePreloadedAdProps {
  onPressAd?: () => void;
  height?: number;
  variant?: 'plain' | 'triangle';
  containerStyle?: StyleProp<ViewStyle>;
}

const MyInterstitialAd: React.FC<MyInterstitialAdProps> = ({
  modalVisible,
  onClose,
}) => {
  const [randomBanner, setRandomBanner] = useState<AdStructure | null>(null);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [showCloseBtn, setShowCloseBtn] = useState(false);

  useEffect(() => {
    console.log('🎯 MyInterstitialAd modalVisible changed:', modalVisible);
    if (modalVisible) {
      const banner = getRandomPreLoadedBanner(PRE_LOADED_BANNERS);
      console.log('🎯 Setting random banner:', banner?.title);
      setRandomBanner(banner);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [modalVisible]);

  useEffect(() => {
    const timeout = setTimeout(() => setShowCloseBtn(true), 2000);

    return () => {
      // setRandomBanner(null);
      setShowCloseBtn(false);
      clearTimeout(timeout);
    };
  }, [modalVisible]);

  const onAdClicked = () => {
    if (randomBanner?.title) {
      // Sanitize event name to follow Firebase rules
      const eventName = `${randomBanner.title}_int_clicked`
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/^[0-9]/, 'event_$&')
        .substring(0, 40);
      analyticsService.logEvent(eventName);
    }
    if (randomBanner?.appLink) {
      Linking.openURL(randomBanner.appLink);
    } else {
      // If no app link, just close the ad
      console.log('No app link available, closing ad');
      onAdClosed();
    }
  };

  const onAdClosed = () => {
    if (randomBanner?.title) {
      // Sanitize event name to follow Firebase rules
      const eventName = `${randomBanner.title}_int_impression`
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/^[0-9]/, 'event_$&')
        .substring(0, 40);
      analyticsService.logEvent(eventName);
    }
    setRandomBanner(getRandomPreLoadedBanner(PRE_LOADED_BANNERS));
    onClose();
  };

  console.log('🎯 MyInterstitialAd render - modalVisible:', modalVisible, 'randomBanner:', !!randomBanner);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={onClose}>
      <View style={styles.modalContainer}>
        {/* Blurred background image */}
        {randomBanner && (
          <Image
            source={randomBanner?.imagePath ?? undefined}
            style={styles.backgroundImage}
            blurRadius={10}
          />
        )}

        {/* Dark overlay on top of blurred background */}
        <View style={styles.backgroundOverlay} />

        {showCloseBtn && (
          <TouchableOpacity style={styles.closeButton} onPress={onAdClosed}>
            <Image source={CLOSE_ICON} style={styles.closeIcon} />
          </TouchableOpacity>
        )}

        {randomBanner && (
          <Animated.View style={[styles.adContainer, { opacity: fadeAnim }]}>
            <TouchableOpacity
              onPress={onAdClicked}
              style={styles.adTouchableArea}>
              <Image
                source={randomBanner?.imagePath ?? undefined}
                style={styles.adImage}
                onError={(error) => console.log('Interstitial image load error:', error)}
              />
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
};

export const InlinePreloadedAd: React.FC<InlinePreloadedAdProps> = ({
  onPressAd,
  height = 84,
  variant = 'plain',
  containerStyle,
}) => {
  const [banner, setBanner] = useState<AdStructure | null>(null);

  useEffect(() => {
    setBanner(getRandomPreLoadedBanner(PRE_LOADED_BANNERS));
  }, []);

  const onInlineAdClicked = () => {
    if (banner?.title) {
      const eventName = `${banner.title}_banner_clicked`
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/^[0-9]/, 'event_$&')
        .substring(0, 40);
      analyticsService.logEvent(eventName);
    }

    if (banner?.appLink) {
      Linking.openURL(banner.appLink);
      onPressAd?.();
      return;
    }

    // No link; rotate to another banner
    setBanner(getRandomPreLoadedBanner(PRE_LOADED_BANNERS));
  };

  if (!banner) return null;

  return (
    <View style={[inlineStyles.container, containerStyle]}>
      <TouchableOpacity
        onPress={onInlineAdClicked}
        style={[inlineStyles.touchArea, { height }]}
        activeOpacity={0.9}
      >
        <Image source={banner.imagePath ?? undefined} style={inlineStyles.image} />
      </TouchableOpacity>
    </View>
  );
};

const inlineStyles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    overflow: 'hidden',
  },
  touchArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  adLabel: {
    position: 'absolute',
    left: 8,
    bottom: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  adLabelText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  triangleCorner: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    borderTopWidth: 28,
    borderRightWidth: 28,
    borderTopColor: 'rgba(0,0,0,0.65)',
    borderRightColor: 'transparent',
  },
  triangleText: {
    position: 'absolute',
    left: 6,
    top: 4,
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Semi-transparent black overlay
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 30,
    right: 20,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 20,
    zIndex: 1000,
  },
  closeIcon: {
    width: 20,
    height: 20,
    tintColor: 'white',
  },
  adContainer: {
    flex: 1,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 100 : 80, // Account for close button
    paddingBottom: 20,
  },
  adTouchableArea: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adImage: {
    width: '95%',
    height: '95%',
    resizeMode: 'contain',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});

export default MyInterstitialAd;

function getRandomPreLoadedBanner(preLoadedBanners: any) {
  console.log(`[FALLBACK_AD] Platform: ${Platform.OS}, Total banners: ${preLoadedBanners.length}`);

  // First try to get banners with both image and app link
  let platformBanners = preLoadedBanners.filter(
    (banner: any) => banner.imagePath && banner.appLink,
  );

  console.log(`[FALLBACK_AD] Banners with image AND appLink: ${platformBanners.length}`);

  // If no valid banners found (especially on iOS), try to get banners with just images
  if (platformBanners.length === 0) {
    console.log('No banners with both image and app link, trying image-only banners...');
    platformBanners = preLoadedBanners.filter(
      (banner: any) => banner.imagePath,
    );

    console.log(`[FALLBACK_AD] Banners with just images: ${platformBanners.length}`);

    // If still no banners, log and return null
    if (platformBanners.length === 0) {
      console.log('No valid banners available for current platform.');
      return null;
    }
  }

  const randomIndex = Math.floor(Math.random() * platformBanners.length);
  const selectedBanner = platformBanners[randomIndex];

  console.log('Selected Banner:', selectedBanner?.title);
  console.log('Banner has appLink:', !!selectedBanner?.appLink);
  console.log('Banner has imagePath:', !!selectedBanner?.imagePath);
  return selectedBanner;
}
