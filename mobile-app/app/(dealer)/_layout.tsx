import React, { useEffect } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Building2, ShoppingCart, PackageCheck, User } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function DealerTabsLayout() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const { colors } = useTheme();

  // Live role & approval guard: redirects immediately if Admin rejects/revokes access
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/(auth)/login');
      return;
    }
    if (profile && profile.role !== 'Dealer') {
      router.replace('/(customer)/home');
      return;
    }
    if (profile?.role === 'Dealer' && profile.dealerStatus !== 'APPROVED') {
      router.replace('/(auth)/dealer-pending');
    }
  }, [user, profile, loading, router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7e22ce',
        tabBarInactiveTintColor: colors.subtext,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="catalog"
        options={{
          title: 'Wholesale',
          tabBarIcon: ({ color, size }) => (
            <Building2 size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="bulk-cart"
        options={{
          title: 'Bulk Cart',
          tabBarIcon: ({ color, size }) => (
            <ShoppingCart size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="dealer-orders"
        options={{
          title: 'Bulk Orders',
          tabBarIcon: ({ color, size }) => (
            <PackageCheck size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
