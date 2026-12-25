import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

// Prevent React Native whatwg-fetch from throwing uncaught RangeError when Android XHR emits status 0
const NativeResponse = globalThis.Response;
if (NativeResponse && !(NativeResponse as { __rnSafe?: boolean }).__rnSafe) {
  const SafeResponse = new Proxy(NativeResponse, {
    construct(target, args, newTarget) {
      const [body, init] = args as [BodyInit | null | undefined, ResponseInit | undefined];
      if (init && typeof init.status === 'number' && (init.status < 200 || init.status > 599)) {
        return Reflect.construct(target, [body, { ...init, status: 503 }], newTarget);
      }
      return Reflect.construct(target, args, newTarget);
    },
  });
  (SafeResponse as { __rnSafe?: boolean }).__rnSafe = true;
  globalThis.Response = SafeResponse;
}

function RootStack() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <RootStack />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
