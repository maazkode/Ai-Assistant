import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';

interface Orientation {
  isLandscape: boolean;
  isPortrait: boolean;
  width: number;
  height: number;
}

export const useOrientation = (): Orientation => {
  const [orientation, setOrientation] = useState(() => {
    const { width, height } = Dimensions.get('window');
    return {
      isLandscape: width > height,
      isPortrait: width <= height,
      width,
      height,
    };
  });

  useEffect(() => {
    const onChange = ({ window }: { window: { width: number; height: number } }) => {
      setOrientation({
        isLandscape: window.width > window.height,
        isPortrait: window.width <= window.height,
        width: window.width,
        height: window.height,
      });
    };

    const subscription = Dimensions.addEventListener('change', onChange);

    return () => {
      subscription?.remove();
    };
  }, []);

  return orientation;
};
