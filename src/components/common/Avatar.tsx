import React from 'react';
import { View, Image, StyleSheet, ViewStyle, ImageSourcePropType } from 'react-native';
import { moderateScale } from '../../utils/responsive';
import { borderRadius } from '../../theme';
import { useTheme } from '../../context/ThemeContext';

interface AvatarProps {
  source?: ImageSourcePropType;
  size?: number;
  style?: ViewStyle;
}

const Avatar: React.FC<AvatarProps> = ({
  source,
  size = moderateScale(50),
  style
}) => {
  const { colors: themeColors } = useTheme();
  const styles = createStyles(themeColors);

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }, style]}>
      {source ? (
        <Image
          source={source}
          style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2 }]} />
      )}
    </View>
  );
};

const createStyles = (themeColors: any) => StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: themeColors.background.tertiary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    backgroundColor: themeColors.border.medium,
  },
});

export default Avatar;
