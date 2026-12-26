import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Star, Plus } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { formatINR } from '@shared/utils';
import type { Product } from '@shared/models';

interface ProductCardProps {
  product: Product;
  isDealerMode: boolean;
  onPress: () => void;
  onAdd: () => void;
}

export function ProductCard({
  product,
  isDealerMode,
  onPress,
  onAdd,
}: ProductCardProps) {
  const { colors, isDark } = useTheme();
  const activePrice = isDealerMode ? product.wholesalePrice : product.retailPrice;
  const discountPct =
    isDealerMode && product.retailPrice > 0
      ? Math.round(((product.retailPrice - product.wholesalePrice) / product.retailPrice) * 100)
      : 0;

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.imageWrap, { backgroundColor: colors.inputBg }]}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
        <View
          style={[styles.categoryBadge, { backgroundColor: colors.primaryLight }]}
        >
          <Text style={[styles.categoryText, { color: colors.primary }]}>
            {product.category}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={[styles.title, { color: colors.text }]}
        >
          {product.name}
        </Text>

        <View style={styles.ratingRow}>
          <Star size={12} color="#f59e0b" fill="#f59e0b" />
          <Text style={[styles.ratingText, { color: colors.subtext }]}>
            {product.rating.toFixed(1)} • {product.specs?.warranty || '1 Yr'}
          </Text>
        </View>

        {isDealerMode && (
          <View style={styles.dealerTagRow}>
            <View style={styles.moqBadge}>
              <Text style={styles.moqText}>MOQ: {product.minBulkQty} units</Text>
            </View>
            {discountPct > 0 && (
              <View style={styles.offBadge}>
                <Text style={styles.offText}>{discountPct}% OFF</Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.footer}>
          <View>
            <Text
              style={[
                styles.price,
                { color: isDealerMode ? (isDark ? '#c084fc' : '#7e22ce') : colors.text },
              ]}
            >
              {formatINR(activePrice)}
            </Text>
            <Text style={[styles.strike, { color: colors.subtext }]}>
              {formatINR(isDealerMode ? product.retailPrice : product.mrp)}
            </Text>
          </View>

          <Pressable
            onPress={onAdd}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
          >
            <Plus size={16} color="#ffffff" />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  imageWrap: {
    height: 140,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
  },
  body: {
    padding: 12,
    gap: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    minHeight: 36,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '500',
  },
  dealerTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  moqBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f3e8ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  moqText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#7e22ce',
  },
  offBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  offText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803d',
  },
  footer: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
  },
  strike: {
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
