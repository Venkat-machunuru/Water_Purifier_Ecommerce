import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Maximize2,
  ShieldCheck,
  ShoppingCart,
  Star,
} from 'lucide-react-native';
import { getProductById } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import { ImageLightbox } from '@/components/ImageLightbox';
import {
  formatINR,
  getEffectiveUnitPrice,
  getMinimumQty,
  isApprovedDealer,
} from '@shared/utils';
import type { Product } from '@shared/models';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const { addToCart } = useCart();
  const { colors } = useTheme();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProductById(id)
      .then((item) => setProduct(item))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text, fontWeight: '700' }}>
          Product not found
        </Text>
      </View>
    );
  }

  const dealerMode = isApprovedDealer(profile?.role, profile?.dealerStatus);
  const price = getEffectiveUnitPrice(
    product,
    profile?.role,
    profile?.dealerStatus
  );
  const minQty = getMinimumQty(product, profile?.role, profile?.dealerStatus);
  const gallery = product.gallery?.length ? product.gallery : [product.imageUrl];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.roundBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable
          onPress={() => setLightboxOpen(true)}
          style={[styles.heroWrap, { backgroundColor: colors.card }]}
        >
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.heroImg}
            resizeMode="contain"
          />
          <View style={styles.zoomBadge}>
            <Maximize2 size={14} color="#ffffff" />
            <Text style={styles.zoomText}>Tap to Zoom</Text>
          </View>
        </Pressable>

        <View style={styles.content}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sku, { color: colors.primary }]}>
              {product.category.toUpperCase()} • {product.sku}
            </Text>
            <View style={styles.ratingBadge}>
              <Star size={13} color="#f59e0b" fill="#f59e0b" />
              <Text style={styles.ratingVal}>{product.rating.toFixed(1)}</Text>
            </View>
          </View>

          <Text style={[styles.name, { color: colors.text }]}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.text }]}>
              {formatINR(price)}
            </Text>
            <Text style={[styles.strike, { color: colors.subtext }]}>
              {formatINR(dealerMode ? product.retailPrice : product.mrp)}
            </Text>
            <View style={styles.warrantyBadge}>
              <ShieldCheck size={14} color="#047857" />
              <Text style={styles.warrantyText}>
                {product.specs?.warranty || '1 Yr Warranty'}
              </Text>
            </View>
          </View>

          {dealerMode && (
            <View style={styles.dealerBox}>
              <Text style={styles.dealerBoxText}>
                Wholesale Tier Unlocked • Minimum Bulk Order Qty: {minQty} units
              </Text>
            </View>
          )}

          <Text style={[styles.desc, { color: colors.subtext }]}>
            {product.description}
          </Text>

          <View
            style={[
              styles.specsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.specsTitle, { color: colors.text }]}>
              Technical Specifications
            </Text>
            {[
              ['Capacity / Rating', product.specs?.capacity],
              ['Purification Stages', product.specs?.stages],
              ['Technology', product.specs?.technology],
              ['Warranty', product.specs?.warranty],
              ['Available Stock', `${product.stock} units`],
            ].map(([k, v]) => (
              <View key={k} style={styles.specRow}>
                <Text style={{ color: colors.subtext, fontSize: 13 }}>{k}</Text>
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                  {v || 'Standard'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => {
            addToCart(product, minQty);
            router.push(dealerMode ? '/(dealer)/bulk-cart' : '/(customer)/cart');
          }}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <ShoppingCart size={18} color="#ffffff" />
          <Text style={styles.addBtnText}>
            Add {minQty > 1 ? `${minQty} Units` : 'to Cart'} •{' '}
            {formatINR(price * minQty)}
          </Text>
        </Pressable>
      </View>

      <ImageLightbox
        visible={lightboxOpen}
        images={gallery}
        onClose={() => setLightboxOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    position: 'absolute',
    top: 48,
    left: 16,
    zIndex: 10,
  },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingBottom: 100 },
  heroWrap: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  heroImg: { width: '85%', height: '85%' },
  zoomBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  zoomText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sku: { fontSize: 12, fontWeight: '800' },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  ratingVal: { fontSize: 12, fontWeight: '800', color: '#b45309' },
  name: { fontSize: 21, fontWeight: '800', lineHeight: 27 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  price: { fontSize: 22, fontWeight: '800' },
  strike: { fontSize: 14, textDecorationLine: 'line-through' },
  warrantyBadge: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  warrantyText: { fontSize: 11, fontWeight: '700', color: '#047857' },
  dealerBox: {
    backgroundColor: '#f3e8ff',
    padding: 10,
    borderRadius: 10,
  },
  dealerBoxText: { color: '#6b21a8', fontSize: 12, fontWeight: '700' },
  desc: { fontSize: 14, lineHeight: 21 },
  specsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  specsTitle: { fontSize: 15, fontWeight: '800' },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    padding: 14,
  },
  addBtn: {
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
