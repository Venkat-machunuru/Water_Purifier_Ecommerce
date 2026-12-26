import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { X, ZoomIn, ZoomOut } from 'lucide-react-native';

interface ImageLightboxProps {
  visible: boolean;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export function ImageLightbox({
  visible,
  images,
  initialIndex = 0,
  onClose,
}: ImageLightboxProps) {
  const [activeIdx, setActiveIdx] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const resetZoom = () => {
    scale.value = withSpring(1);
    savedScale.value = 1;
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedX.value = 0;
    savedY.value = 0;
    setZoomed(false);
  };

  useEffect(() => {
    if (visible) {
      setActiveIdx(initialIndex);
      resetZoom();
    }
  }, [visible, initialIndex]);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.min(4, Math.max(1, savedScale.value * e.scale));
      scale.value = next;
    })
    .onEnd(() => {
      if (scale.value <= 1.05) {
        scale.value = withSpring(1);
        savedScale.value = 1;
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedX.value = 0;
        savedY.value = 0;
        runOnJS(setZoomed)(false);
      } else {
        savedScale.value = scale.value;
        runOnJS(setZoomed)(true);
      }
    });

  const panGesture = Gesture.Pan()
    .minPointers(1)
    .onUpdate((e) => {
      if (savedScale.value > 1) {
        translateX.value = savedX.value + e.translationX;
        translateY.value = savedY.value + e.translationY;
      }
    })
    .onEnd(() => {
      if (savedScale.value > 1) {
        savedX.value = translateX.value;
        savedY.value = translateY.value;
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1.1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedX.value = 0;
        savedY.value = 0;
        runOnJS(setZoomed)(false);
      } else {
        scale.value = withSpring(2.2);
        savedScale.value = 2.2;
        runOnJS(setZoomed)(true);
      }
    });

  const composed = Gesture.Simultaneous(
    pinchGesture,
    panGesture,
    doubleTapGesture
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const handleToggleButtonZoom = () => {
    if (zoomed) {
      resetZoom();
    } else {
      scale.value = withSpring(2);
      savedScale.value = 2;
      setZoomed(true);
    }
  };

  const currentUrl = images[activeIdx] || images[0];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.backdrop}>
        <View style={styles.topBar}>
          <Text style={styles.counter}>
            {activeIdx + 1} / {Math.max(1, images.length)}
          </Text>
          <View style={styles.actions}>
            <Pressable onPress={handleToggleButtonZoom} style={styles.iconBtn}>
              {zoomed ? (
                <ZoomOut size={20} color="#ffffff" />
              ) : (
                <ZoomIn size={20} color="#ffffff" />
              )}
            </Pressable>
            <Pressable onPress={onClose} style={styles.iconBtn}>
              <X size={22} color="#ffffff" />
            </Pressable>
          </View>
        </View>

        <View style={styles.centerWrap}>
          <GestureDetector gesture={composed}>
            <Animated.View style={animatedStyle}>
              <Image
                source={{ uri: currentUrl }}
                resizeMode="contain"
                style={styles.mainImage}
              />
            </Animated.View>
          </GestureDetector>
        </View>

        {images.length > 1 && (
          <View style={styles.thumbRow}>
            {images.map((uri, idx) => (
              <Pressable
                key={idx}
                onPress={() => {
                  setActiveIdx(idx);
                  resetZoom();
                }}
                style={[
                  styles.thumbWrap,
                  activeIdx === idx && styles.thumbActive,
                ]}
              >
                <Image source={{ uri }} style={styles.thumbImg} />
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.hint}>Pinch or double-tap image to zoom</Text>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.96)',
    justifyContent: 'space-between',
    paddingVertical: 44,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  counter: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  mainImage: {
    width: width - 32,
    height: height * 0.56,
  },
  thumbRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  thumbWrap: {
    width: 52,
    height: 52,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbActive: {
    borderColor: '#38bdf8',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  hint: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 12,
  },
});
