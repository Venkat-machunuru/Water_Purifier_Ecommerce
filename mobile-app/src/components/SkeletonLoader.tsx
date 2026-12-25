import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

export function SkeletonGrid() {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View style={styles.grid}>
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.card,
            {
              opacity,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.imgBox, { backgroundColor: colors.inputBg }]} />
          <View style={[styles.lineLg, { backgroundColor: colors.inputBg }]} />
          <View style={[styles.lineSm, { backgroundColor: colors.inputBg }]} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 16,
  },
  card: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  imgBox: {
    height: 115,
    borderRadius: 10,
  },
  lineLg: {
    height: 14,
    borderRadius: 6,
    width: '85%',
  },
  lineSm: {
    height: 12,
    borderRadius: 6,
    width: '50%',
  },
});
