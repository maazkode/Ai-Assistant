import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { spacing, typography } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

const TypingLoader: React.FC = () => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);
  const typingAnimation = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(typingAnimation, {
          toValue: 1.2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(typingAnimation, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnimation.start();
    return () => pulseAnimation.stop();
  }, [typingAnimation]);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>AI is thinking...</Text>
    </View>
  );
};

const createStyles = (themeColors: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    text: {
      fontSize: typography.fontSize.base,
      color: themeColors.text.secondary,
      fontFamily: typography.fontFamily.regular,
      fontStyle: 'italic',
    },
  });

export default TypingLoader;
