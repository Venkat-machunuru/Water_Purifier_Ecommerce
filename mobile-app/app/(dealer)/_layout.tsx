import React from 'react';
import { Tabs } from 'expo-router';
import { Building2, ShoppingCart, PackageCheck, User } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';

export default function DealerTabsLayout() {
  const { colors } = useTheme();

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
