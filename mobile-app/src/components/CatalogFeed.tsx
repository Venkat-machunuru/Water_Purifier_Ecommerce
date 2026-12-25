import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowUpDown,
  Building2,
  Moon,
  Search,
  ShoppingCart,
  Sun,
} from 'lucide-react-native';
import { subscribeToCatalog } from '@/services/productService';
import { useTheme } from '@/context/ThemeContext';
import { useCart } from '@/context/CartContext';
import { ProductCard } from './ProductCard';
import { SkeletonGrid } from './SkeletonLoader';
import type { Product, ProductCategory } from '@shared/models';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Purifiers',
  'Dispensers',
  'Pumps',
  'Filters',
  'Spares',
];

interface CatalogFeedProps {
  mode: 'customer' | 'dealer';
  businessName?: string;
}

export function CatalogFeed({ mode, businessName }: CatalogFeedProps) {
  const router = useRouter();
  const { isDark, colors, toggleTheme } = useTheme();
  const { addToCart, itemCount } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [sortOrder, setSortOrder] = useState<'default' | 'asc' | 'desc'>(
    'default'
  );

  const badgeScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const unsub = subscribeToCatalog(
      (data) => {
        setProducts(data);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (itemCount > 0) {
      Animated.sequence([
        Animated.spring(badgeScale, {
          toValue: 1.3,
          useNativeDriver: true,
        }),
        Animated.spring(badgeScale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [itemCount, badgeScale]);

  const isDealerMode = mode === 'dealer';

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    if (sortOrder !== 'default') {
      list = [...list].sort((a, b) => {
        const pa = isDealerMode ? a.wholesalePrice : a.retailPrice;
        const pb = isDealerMode ? b.wholesalePrice : b.retailPrice;
        return sortOrder === 'asc' ? pa - pb : pb - pa;
      });
    }

    return list;
  }, [products, category, search, sortOrder, isDealerMode]);

  const cycleSort = () => {
    setSortOrder((prev) =>
      prev === 'default' ? 'asc' : prev === 'asc' ? 'desc' : 'default'
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>
            Califnco Aqua
          </Text>
          <Text style={[styles.brandSub, { color: colors.subtext }]}>
            {isDealerMode
              ? `Dealer Portal • ${businessName || 'Wholesale'}`
              : 'Pure Water Solutions'}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleTheme}
            style={[
              styles.iconPill,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {isDark ? (
              <Sun size={18} color="#fbbf24" />
            ) : (
              <Moon size={18} color={colors.text} />
            )}
          </Pressable>

          <Pressable
            onPress={() =>
              router.push(isDealerMode ? '/(dealer)/bulk-cart' : '/(customer)/cart')
            }
            style={[
              styles.iconPill,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <ShoppingCart size={18} color={colors.primary} />
            {itemCount > 0 && (
              <Animated.View
                style={[
                  styles.cartBadge,
                  { transform: [{ scale: badgeScale }] },
                ]}
              >
                <Text style={styles.cartBadgeText}>{itemCount}</Text>
              </Animated.View>
            )}
          </Pressable>
        </View>
      </View>

      {isDealerMode && (
        <View style={styles.dealerBanner}>
          <Building2 size={16} color="#ffffff" />
          <Text style={styles.dealerBannerText}>
            Approved Dealer Mode: Wholesale Pricing (~30% OFF) & MOQ Active
          </Text>
        </View>
      )}

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Search size={16} color={colors.subtext} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search purifiers, pumps, RO filters..."
            placeholderTextColor={colors.subtext}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
        <Pressable
          onPress={cycleSort}
          style={[
            styles.sortBtn,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <ArrowUpDown size={16} color={colors.primary} />
          <Text style={[styles.sortText, { color: colors.text }]}>
            {sortOrder === 'asc'
              ? 'Low'
              : sortOrder === 'desc'
              ? 'High'
              : 'Sort'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.chipsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#ffffff' : colors.text },
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <SkeletonGrid />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrap}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No products found
              </Text>
              <Text style={[styles.emptySub, { color: colors.subtext }]}>
                Seed your Firestore catalog with scripts/seed_products.py or try a different search.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              isDealerMode={isDealerMode}
              onPress={() => router.push(`/product/${item.id}`)}
              onAdd={() => addToCart(item)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandTitle: { fontSize: 20, fontWeight: '800' },
  brandSub: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconPill: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ef4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: { color: '#ffffff', fontSize: 10, fontWeight: '800' },
  dealerBanner: {
    backgroundColor: '#6d28d9',
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dealerBannerText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: { flex: 1, fontSize: 13 },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  sortText: { fontSize: 12, fontWeight: '600' },
  chipsContainer: { paddingVertical: 12 },
  chipsRow: { paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  columnWrap: { gap: 12, paddingHorizontal: 16 },
  listContent: { paddingBottom: 32 },
  emptyBox: { padding: 32, alignItems: 'center', gap: 6 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { fontSize: 12, textAlign: 'center' },
});
