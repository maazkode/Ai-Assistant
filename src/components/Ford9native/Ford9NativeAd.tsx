import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
} from 'react-native';

// Global counter to alternate between apps across all instances
let globalAdCounter = 0;

interface Ford9NativeAdProps {
  style?: any;
  imageHeight?: number;
}

interface AppInfo {
  id: string;
  packageName: string;
  title: string;
  description: string;
  image: any;
  playStoreUrl: string;
}

const FORD9_APPS: AppInfo[] = [
  {
    id: 'ai-story',
    packageName: 'com.ford9.AI.Story.Maker.Novel.Generator.Creator.Writer.Builder',
    title: 'AI Story Generator',
    description: 'Turn ideas into legendary tales with AI-powered story creation',
    image: require('./NativeadImages/AiStory.png'),
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.ford9.AI.Story.Maker.Novel.Generator.Creator.Writer.Builder',
  },
  {
    id: 'ai-code',
    packageName:
      'com.ford9.ai.coding.generator.code.creator.maker.writer.builder.assistant',
    title: 'AI Code Generator',
    description: 'Generate code in Python, JavaScript, HTML, CSS, and more',
    image: require('./NativeadImages/AICode.png'),
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.ford9.ai.coding.generator.code.creator.maker.writer.builder.assistant',
  },
];

const Ford9NativeAd: React.FC<Ford9NativeAdProps> = ({ style, imageHeight }) => {
  const [selectedApp, setSelectedApp] = useState<AppInfo | null>(null);
  const hasSelectedRef = useRef(false);

  // Alternate between apps using global counter
  useEffect(() => {
    if (!hasSelectedRef.current) {
      // Increment global counter and select app based on counter (alternate)
      const appIndex = globalAdCounter % FORD9_APPS.length;
      globalAdCounter++;
      setSelectedApp(FORD9_APPS[appIndex]);
      hasSelectedRef.current = true;
      console.log('📱 Ford9NativeAd - Selected app:', FORD9_APPS[appIndex].title);
    }
  }, []);

  if (!selectedApp) {
    console.log('⏳ Ford9NativeAd - App not selected yet, waiting...');
    return null;
  }

  console.log('✅ Ford9NativeAd - Rendering ad for:', selectedApp.title);

  const handlePress = async () => {
    try {
      const url = selectedApp.playStoreUrl;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        console.log('Cannot open Play Store URL');
      }
    } catch (error) {
      console.log('Error opening Play Store:', error);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.adCard, style]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {/* App Image - Full ad design */}
      <Image
        source={selectedApp.image}
        style={[
          styles.appImage,
          imageHeight ? { height: imageHeight } : null,
          style?.borderRadius !== undefined ? { borderRadius: style.borderRadius } : null
        ]}
        resizeMode="stretch"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  adCard: {
    borderRadius: 12,
    padding: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    shadowColor: 'transparent',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    width: '100%',
    overflow: 'hidden',
  },
  appImage: {
    width: '100%',
    height: 320,
    borderRadius: 12,
  },
});

export default Ford9NativeAd;

