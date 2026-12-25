import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

  const currentUrl = images[activeIdx] || images[0];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.topBar}>
          <Text style={styles.counter}>
            {activeIdx + 1} / {Math.max(1, images.length)}
          </Text>
          <View style={styles.actions}>
            <Pressable
              onPress={() => setZoomed((z) => !z)}
              style={styles.iconBtn}
            >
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

        <ScrollView
          maximumZoomScale={3}
          minimumZoomScale={1}
          centerContent
          contentContainerStyle={styles.scrollCenter}
        >
          <Pressable onPress={() => setZoomed((z) => !z)}>
            <Image
              source={{ uri: currentUrl }}
              resizeMode="contain"
              style={[
                styles.mainImage,
                zoomed && { transform: [{ scale: 1.85 }] },
              ]}
            />
          </Pressable>
        </ScrollView>

        {images.length > 1 && (
          <View style={styles.thumbRow}>
            {images.map((uri, idx) => (
              <Pressable
                key={idx}
                onPress={() => {
                  setActiveIdx(idx);
                  setZoomed(false);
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

        <Text style={styles.hint}>Pinch or tap image to zoom</Text>
      </View>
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
  scrollCenter: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
