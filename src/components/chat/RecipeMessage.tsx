import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  ScrollView,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import { typography, spacing, borderRadius } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { useTheme } from '../../context/ThemeContext';
import type { YouTubeVideo } from '../../types/chat';

interface RecipeMessageProps {
  text: string;
  videos?: YouTubeVideo[];
}

interface ParsedRecipe {
  intro?: string;
  title?: string;
  meta?: string; // Prep, Cook, Servings
  ingredients?: string[];
  steps?: string[];
  tips?: string;
  outro?: string;
}

const RecipeMessage: React.FC<RecipeMessageProps> = ({ text, videos }) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());
  const [checkedSteps, setCheckedSteps] = useState<Set<number>>(new Set());

  // Parse the markdown text into recipe sections
  const parseRecipe = (markdown: string): ParsedRecipe => {
    // ... same logic
    const recipe: ParsedRecipe = {};
    const lines = markdown.split('\n');

    let currentSection: 'intro' | 'ingredients' | 'steps' | 'tips' | null = 'intro';
    let intro: string[] = [];
    let ingredients: string[] = [];
    let steps: string[] = [];
    let tips: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Recipe title (## Title)
      if (line.startsWith('## ') && !recipe.title) {
        recipe.title = line.replace('## ', '').trim();
        currentSection = null;
        continue;
      }

      // Meta line (Prep: X | Cook: X | Servings: X)
      if (line.includes('**Prep:**') && line.includes('**Cook:**')) {
        recipe.meta = line;
        currentSection = null;
        continue;
      }

      // Section headers
      if (line.startsWith('### Ingredients')) {
        currentSection = 'ingredients';
        continue;
      }
      if (line.startsWith('### Steps')) {
        currentSection = 'steps';
        continue;
      }
      if (line.includes('💡 Tips') || line.startsWith('### Tips')) {
        currentSection = 'tips';
        continue;
      }

      // Content based on current section
      if (line.length === 0) continue;

      if (currentSection === 'intro' && !line.startsWith('##') && !line.startsWith('###')) {
        intro.push(line);
      } else if (currentSection === 'ingredients' && line.startsWith('-')) {
        ingredients.push(line.replace(/^-\s*/, '').trim());
      } else if (currentSection === 'steps' && /^\d+\./.test(line)) {
        steps.push(line.replace(/^\d+\.\s*/, '').trim());
      } else if (currentSection === 'tips' && !line.startsWith('###')) {
        tips.push(line);
      }
    }

    if (intro.length > 0) recipe.intro = intro.join(' ');
    if (ingredients.length > 0) recipe.ingredients = ingredients;
    if (steps.length > 0) recipe.steps = steps;
    if (tips.length > 0) recipe.tips = tips.join(' ');

    return recipe;
  };

  const recipe = parseRecipe(text);
  const isRecipe = !!(recipe.title && (recipe.ingredients || recipe.steps));

  const toggleIngredient = (index: number) => {
    const newChecked = new Set(checkedIngredients);
    if (newChecked.has(index)) {
      newChecked.delete(index);
    } else {
      newChecked.add(index);
    }
    setCheckedIngredients(newChecked);
  };

  const toggleStep = (index: number) => {
    const newChecked = new Set(checkedSteps);
    if (newChecked.has(index)) {
      newChecked.delete(index);
    } else {
      newChecked.add(index);
    }
    setCheckedSteps(newChecked);
  };

  const openYouTubeVideo = (link: string) => {
    Linking.openURL(link).catch(err => console.log('Error opening video:', err));
  };

  // If not a recipe, render as plain text
  if (!isRecipe) {
    return <Text style={styles.plainText}>{text}</Text>;
  }

  return (
    <View style={styles.container}>
      {/* Intro text */}
      {recipe.intro && <Text style={styles.intro}>{recipe.intro}</Text>}

      {/* Recipe Title */}
      {recipe.title && <Text style={styles.recipeTitle}>{recipe.title}</Text>}

      {/* Meta info (Prep, Cook, Servings) */}
      {recipe.meta && (
        <Text style={styles.meta}>
          {recipe.meta
            .replace(/\*\*/g, '')
            .replace('Prep:', '')
            .replace('Cook:', '')
            .replace('Servings:', '')}
        </Text>
      )}

      {/* Ingredients Section */}
      {recipe.ingredients && recipe.ingredients.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {recipe.ingredients.map((ingredient, index) => (
            <TouchableOpacity
              key={index}
              style={styles.checkboxRow}
              onPress={() => toggleIngredient(index)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkbox,
                  checkedIngredients.has(index) && styles.checkboxChecked,
                ]}
              >
                {checkedIngredients.has(index) && (
                  <FontAwesome name="check" size={moderateScale(12)} color={themeColors.white} />
                )}
              </View>
              <Text
                style={[
                  styles.ingredientText,
                  checkedIngredients.has(index) && styles.checkedText,
                ]}
              >
                {ingredient}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Steps Section */}
      {recipe.steps && recipe.steps.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Steps</Text>
          {recipe.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Tips Section */}
      {recipe.tips && (
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Tips & Variations</Text>
          <Text style={styles.tipsText}>{recipe.tips}</Text>
        </View>
      )}

      {/* YouTube Videos Section */}
      {videos && videos.length > 0 && (
        <View style={styles.videosSection}>
          <Text style={styles.sectionTitle}>Related Videos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {videos.map((video, index) => (
              <TouchableOpacity
                key={video.id}
                style={[styles.videoCard, index === 0 && styles.videoCardFirst]}
                onPress={() => openYouTubeVideo(video.link)}
                activeOpacity={0.8}
              >
                <Image source={{ uri: video.thumbnail }} style={styles.videoThumbnail} />
                <View style={styles.playIconOverlay}>
                  <FontAwesome name="circle-play" size={moderateScale(40)} color="rgba(255,255,255,0.9)" />
                </View>
                <Text style={styles.videoTitle} numberOfLines={2}>
                  {video.title}
                </Text>
                <Text style={styles.videoChannel} numberOfLines={1}>
                  {video.channel}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    width: '100%',
  },
  plainText: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.primary,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  intro: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.primary,
    marginBottom: spacing.md,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  recipeTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: themeColors.text.primary,
    marginBottom: spacing.xs,
  },
  meta: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: themeColors.text.primary,
    marginBottom: spacing.md,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  checkbox: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(4),
    borderWidth: 2,
    borderColor: themeColors.border.medium,
    backgroundColor: themeColors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginTop: spacing.xs / 2,
  },
  checkboxChecked: {
    backgroundColor: themeColors.primary,
    borderColor: themeColors.primary,
  },
  ingredientText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.primary,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    color: themeColors.text.secondary,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  stepNumber: {
    width: moderateScale(28),
    height: moderateScale(28),
    borderRadius: moderateScale(14),
    backgroundColor: themeColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    marginTop: spacing.xs / 2,
  },
  stepNumberText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    fontFamily: typography.fontFamily.bold,
    color: themeColors.white,
  },
  stepText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.primary,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  tipsSection: {
    backgroundColor: themeColors.background.tertiary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  tipsTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semiBold,
    fontFamily: typography.fontFamily.semiBold,
    color: themeColors.text.primary,
    marginBottom: spacing.sm,
  },
  tipsText: {
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    lineHeight: typography.fontSize.base * typography.lineHeight.normal,
  },
  videosSection: {
    marginBottom: spacing.lg,
  },
  videoCard: {
    width: moderateScale(200),
    marginRight: spacing.md,
  },
  videoCardFirst: {
    marginLeft: 0,
  },
  videoThumbnail: {
    width: moderateScale(200),
    height: moderateScale(112), // 16:9 aspect ratio
    borderRadius: borderRadius.lg,
    backgroundColor: themeColors.background.secondary,
  },
  playIconOverlay: {
    position: 'absolute',
    top: moderateScale(36),
    left: moderateScale(80),
  },
  videoTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: themeColors.fontWeight?.medium || '500',
    fontFamily: typography.fontFamily.medium,
    color: themeColors.text.primary,
    marginTop: spacing.sm,
    lineHeight: typography.fontSize.sm * typography.lineHeight.tight,
  },
  videoChannel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: themeColors.text.secondary,
    marginTop: spacing.xs / 2,
  },
});

export default RecipeMessage;
