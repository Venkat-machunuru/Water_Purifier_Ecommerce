import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import * as Location from 'expo-location';
import { ArrowLeft, Check, Crosshair, MapPin } from 'lucide-react-native';
import { GEOAPIFY_API_KEY } from '@/config/firebase';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import type { GeoAddress } from '@shared/models';

export default function MapAddressPickerScreen() {
  const router = useRouter();
  const webViewRef = useRef<WebView>(null);
  const { setSelectedAddress, selectedAddress } = useCart();
  const { saveUserAddress } = useAuth();
  const { colors } = useTheme();

  const PLACEHOLDER_ADDRESS = 'Drag map or tap GPS to select address';
  const [coords, setCoords] = useState({
    lat: selectedAddress?.lat ?? 12.9716,
    lng: selectedAddress?.lng ?? 77.5946,
  });
  const [fullAddress, setFullAddress] = useState(
    selectedAddress?.fullAddress &&
      selectedAddress.fullAddress !== PLACEHOLDER_ADDRESS
      ? selectedAddress.fullAddress
      : PLACEHOLDER_ADDRESS
  );
  const [city, setCity] = useState<string | undefined>(selectedAddress?.city);
  const [pincode, setPincode] = useState<string | undefined>(
    selectedAddress?.pincode
  );
  const [landmark, setLandmark] = useState(selectedAddress?.landmark ?? '');
  const [geocoding, setGeocoding] = useState(false);

  const reverseGeocode = async (lat: number, lng: number) => {
    setGeocoding(true);
    try {
      if (GEOAPIFY_API_KEY) {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${GEOAPIFY_API_KEY}`
        );
        const data = await res.json();
        const props = data?.features?.[0]?.properties;
        if (props?.formatted) {
          setFullAddress(props.formatted);
          setCity(props.city || props.county || undefined);
          setPincode(props.postcode || undefined);
          return;
        }
      }

      // Free fallback: OpenStreetMap Nominatim reverse geocoding (zero API key)
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        { headers: { 'User-Agent': 'CalifncoAquaApp/1.0' } }
      );
      const nomData = await nomRes.json();
      if (nomData?.display_name) {
        setFullAddress(nomData.display_name);
        setCity(
          nomData.address?.city ||
            nomData.address?.town ||
            nomData.address?.village ||
            nomData.address?.state_district ||
            undefined
        );
        setPincode(nomData.address?.postcode || undefined);
      } else {
        setFullAddress(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
      }
    } catch {
      setFullAddress(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
    } finally {
      setGeocoding(false);
    }
  };

  // Resolve initial pin address automatically so placeholder text is never saved
  useEffect(() => {
    if (!selectedAddress?.fullAddress || selectedAddress.fullAddress === PLACEHOLDER_ADDRESS) {
      reverseGeocode(coords.lat, coords.lng);
    }
  }, []);

  const handleUseCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Needed',
        'Enable location permission or drag the map pin manually.'
      );
      return;
    }

    const pos = await Location.getCurrentPositionAsync({});
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    setCoords({ lat, lng });

    webViewRef.current?.injectJavaScript(
      `window.moveMap(${lat}, ${lng}); true;`
    );
    await reverseGeocode(lat, lng);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        lat: number;
        lng: number;
      };
      if (typeof data.lat === 'number' && typeof data.lng === 'number') {
        setCoords(data);
        reverseGeocode(data.lat, data.lng);
      }
    } catch {
      // ignore malformed messages
    }
  };

  const handleConfirm = async () => {
    if (geocoding) {
      Alert.alert('Please Wait', 'Still resolving your delivery address.');
      return;
    }
    if (!fullAddress.trim() || fullAddress === PLACEHOLDER_ADDRESS) {
      Alert.alert(
        'Select a Location',
        'Drag the map pin or tap the GPS icon to resolve a delivery address first.'
      );
      return;
    }
    const addr: GeoAddress = {
      lat: coords.lat,
      lng: coords.lng,
      fullAddress,
      landmark: landmark.trim() || undefined,
      city,
      pincode,
    };
    setSelectedAddress(addr);
    await saveUserAddress(addr);
    router.back();
  };

  const leafletHtml = useMemo(
    () => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
    .center-pin {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -100%);
      z-index: 1000;
      pointer-events: none;
      font-size: 32px;
      filter: drop-shadow(0 3px 4px rgba(0,0,0,0.4));
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div class="center-pin">📍</div>
  <script>
    const map = L.map('map').setView([${coords.lat}, ${coords.lng}], 16);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);

    map.on('moveend', function () {
      const c = map.getCenter();
      window.ReactNativeWebView.postMessage(JSON.stringify({ lat: c.lat, lng: c.lng }));
    });

    window.moveMap = function(lat, lng) {
      map.setView([lat, lng], 16);
    };
  </script>
</body>
</html>
`,
    []
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Select Delivery Pin (OSM)
        </Text>
        <Pressable onPress={handleUseCurrentLocation} style={styles.gpsBtn}>
          <Crosshair size={18} color={colors.primary} />
        </Pressable>
      </View>

      <View style={styles.mapWrap}>
        <WebView
          ref={webViewRef}
          source={{ html: leafletHtml }}
          onMessage={handleMessage}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          style={{ flex: 1 }}
        />
      </View>

      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        <View style={styles.addrRow}>
          <MapPin size={18} color={colors.primary} />
          <Text style={[styles.addrText, { color: colors.text }]} numberOfLines={3}>
            {geocoding ? 'Resolving address...' : fullAddress}
          </Text>
          {geocoding && <ActivityIndicator size="small" color={colors.primary} />}
        </View>

        <TextInput
          value={landmark}
          onChangeText={setLandmark}
          placeholder="House / Flat No. & Landmark (e.g. Near Metro Gate 2)"
          placeholderTextColor={colors.subtext}
          style={[
            styles.input,
            {
              color: colors.text,
              borderColor: colors.border,
              backgroundColor: colors.inputBg,
            },
          ]}
        />

        <Pressable
          onPress={handleConfirm}
          style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
        >
          <Check size={18} color="#ffffff" />
          <Text style={styles.confirmText}>Confirm Delivery Address</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topHeader: {
    paddingTop: 50,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: '800' },
  gpsBtn: { padding: 6 },
  mapWrap: { flex: 1 },
  sheet: {
    padding: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  addrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  addrText: { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13,
  },
  confirmBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
});
