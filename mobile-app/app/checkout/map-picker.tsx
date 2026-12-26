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

const PLACEHOLDER_ADDRESS = 'Drag map or tap GPS to select address';

export default function MapAddressPickerScreen() {
  const router = useRouter();
  const webViewRef = useRef<WebView>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqIdRef = useRef(0);
  const skipNextMoveEndRef = useRef(false);

  const { setSelectedAddress, selectedAddress } = useCart();
  const { saveUserAddress } = useAuth();
  const { colors } = useTheme();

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
  const [locating, setLocating] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [webViewKey, setWebViewKey] = useState(0);

  const reverseGeocode = async (lat: number, lng: number) => {
    const myReqId = ++reqIdRef.current;
    setGeocoding(true);
    try {
      // 1. Primary: Geoapify (if API key configured)
      if (GEOAPIFY_API_KEY) {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&apiKey=${GEOAPIFY_API_KEY}`
        );
        if (res.ok) {
          const data = await res.json();
          const props = data?.features?.[0]?.properties;
          if (myReqId !== reqIdRef.current) return;
          if (props?.formatted) {
            setFullAddress(props.formatted);
            setCity(props.city || props.county || undefined);
            setPincode(props.postcode || undefined);
            return;
          }
        }
      }

      // 2. Free OSM Nominatim reverse geocoding
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
        {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'CalifncoAquaApp/1.0 (https://califnco-aqua-admin.vercel.app)',
          },
        }
      );
      if (nomRes.ok) {
        const nomData = await nomRes.json();
        if (myReqId !== reqIdRef.current) return;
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
          return;
        }
      }

      // 3. Zero-key fallback if Nominatim rate-limits (429) or blocks (403)
      const bdcRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      if (bdcRes.ok) {
        const bdcData = await bdcRes.json();
        if (myReqId !== reqIdRef.current) return;
        const parts = [
          bdcData?.locality,
          bdcData?.city,
          bdcData?.principalSubdivision,
          bdcData?.postcode,
          bdcData?.countryName,
        ].filter(Boolean);
        if (parts.length > 0) {
          setFullAddress(parts.join(', '));
          setCity(bdcData?.city || bdcData?.locality || undefined);
          setPincode(bdcData?.postcode || undefined);
          return;
        }
      }

      if (myReqId === reqIdRef.current) {
        setFullAddress(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
      }
    } catch {
      if (myReqId === reqIdRef.current) {
        setFullAddress(`Lat ${lat.toFixed(5)}, Lng ${lng.toFixed(5)}`);
      }
    } finally {
      if (myReqId === reqIdRef.current) {
        setGeocoding(false);
      }
    }
  };

  const scheduleReverseGeocode = (lat: number, lng: number) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      reverseGeocode(lat, lng);
    }, 600);
  };

  // Resolve initial pin address automatically so placeholder text is never saved
  useEffect(() => {
    if (
      !selectedAddress?.fullAddress ||
      selectedAddress.fullAddress === PLACEHOLDER_ADDRESS
    ) {
      reverseGeocode(coords.lat, coords.lng);
    }
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleUseCurrentLocation = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert(
          'GPS Is Off',
          'Please turn on your phone Location / GPS service and try again.'
        );
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Needed',
          'Enable location permission or drag the map pin manually.'
        );
        return;
      }

      let pos: Location.LocationObject | null = null;
      try {
        pos = await Promise.race([
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('GPS_TIMEOUT')), 10000)
          ),
        ]);
      } catch {
        pos = await Location.getLastKnownPositionAsync();
      }

      if (!pos) {
        Alert.alert(
          'Location Unavailable',
          'Could not get GPS fix right now. Please drag the map pin manually.'
        );
        return;
      }

      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCoords({ lat, lng });

      // Prevent duplicate reverseGeocode triggered by Leaflet's moveend event
      skipNextMoveEndRef.current = true;
      webViewRef.current?.injectJavaScript(
        `window.moveMap && window.moveMap(${lat}, ${lng}); true;`
      );
      await reverseGeocode(lat, lng);
    } catch (err) {
      Alert.alert(
        'Location Error',
        err instanceof Error
          ? err.message
          : 'Unable to fetch your current location.'
      );
    } finally {
      setLocating(false);
    }
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        lat: number;
        lng: number;
      };
      if (typeof data.lat === 'number' && typeof data.lng === 'number') {
        setCoords(data);
        if (skipNextMoveEndRef.current) {
          skipNextMoveEndRef.current = false;
          return;
        }
        scheduleReverseGeocode(data.lat, data.lng);
      }
    } catch {
      // ignore malformed messages
    }
  };

  const handleConfirm = async () => {
    if (geocoding || locating) {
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

  const initialLat = coords.lat;
  const initialLng = coords.lng;

  const leafletHtml = useMemo(
    () => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" onerror="this.onerror=null;this.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css'" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    if (typeof L === 'undefined') {
      document.write('<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"><\\/script>');
    }
  </script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; }
    .center-pin {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -100%);
      z-index: 1000;
      pointer-events: none;
      width: 34px;
      height: 34px;
      filter: drop-shadow(0 3px 5px rgba(0,0,0,0.4));
    }
    .err-banner {
      display: none;
      position: fixed;
      top: 10px;
      left: 10px;
      right: 10px;
      z-index: 1200;
      background: #fee2e2;
      color: #991b1b;
      padding: 8px 12px;
      border-radius: 8px;
      font-family: system-ui, sans-serif;
      font-size: 12px;
      font-weight: 600;
      text-align: center;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div id="err" class="err-banner">Map tiles loading slowly — check internet connection.</div>
  <svg class="center-pin" viewBox="0 0 24 24" fill="#dc2626" stroke="#ffffff" stroke-width="1.5">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>
  </svg>
  <script>
    if (typeof L === 'undefined') {
      document.getElementById('err').style.display = 'block';
    } else {
      const map = L.map('map', { zoomControl: true }).setView([${initialLat}, ${initialLng}], 16);
      // CARTO Voyager OSM tiles work reliably in Android WebView without referer blocking
      const primary = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '© OpenStreetMap © CARTO'
      });
      primary.on('tileerror', function() {
        if (!window.__osmFallback) {
          window.__osmFallback = true;
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
          }).addTo(map);
        }
      });
      primary.addTo(map);

      setTimeout(function() { map.invalidateSize(); }, 250);

      map.on('moveend', function () {
        const c = map.getCenter();
        window.ReactNativeWebView.postMessage(JSON.stringify({ lat: c.lat, lng: c.lng }));
      });

      window.moveMap = function(lat, lng) {
        map.setView([lat, lng], 16, { animate: true });
      };
    }
  </script>
</body>
</html>
`,
    []
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topHeader,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Select Delivery Pin (OSM)
        </Text>
        <Pressable
          onPress={handleUseCurrentLocation}
          disabled={locating}
          style={styles.gpsBtn}
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Crosshair size={18} color={colors.primary} />
          )}
        </Pressable>
      </View>

      <View style={styles.mapWrap}>
        {mapError ? (
          <View style={[styles.loadingOverlay, { backgroundColor: colors.inputBg, padding: 24 }]}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>
              Map could not load
            </Text>
            <Text style={{ color: colors.subtext, fontSize: 12, textAlign: 'center', marginTop: 6 }}>
              {mapError}. You can still tap the GPS button above or retry loading the map.
            </Text>
            <Pressable
              onPress={() => {
                setMapError(null);
                setWebViewKey((k) => k + 1);
              }}
              style={[styles.confirmBtn, { backgroundColor: colors.primary, marginTop: 14, paddingHorizontal: 20, paddingVertical: 10 }]}
            >
              <Text style={styles.confirmText}>Retry Map</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            key={webViewKey}
            ref={webViewRef}
            source={{
              html: leafletHtml,
              baseUrl: 'https://califnco-aqua-admin.vercel.app',
            }}
            onMessage={handleMessage}
            onError={(e) => setMapError(e.nativeEvent.description || 'WebView error')}
            onRenderProcessGone={() => setMapError('Map renderer restarted')}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="always"
            originWhitelist={['*']}
            setSupportMultipleWindows={false}
            overScrollMode="never"
            containerStyle={{ flex: 1 }}
            startInLoadingState
            renderLoading={() => (
              <View style={[styles.loadingOverlay, { backgroundColor: colors.inputBg }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: colors.subtext, marginTop: 8, fontSize: 12 }}>
                  Loading map...
                </Text>
              </View>
            )}
            style={{ flex: 1, backgroundColor: '#e2e8f0' }}
          />
        )}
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
          style={[
            styles.confirmBtn,
            {
              backgroundColor: colors.primary,
              opacity: geocoding || locating ? 0.6 : 1,
            },
          ]}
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
  gpsBtn: { padding: 6, width: 32, alignItems: 'center' },
  mapWrap: { flex: 1 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
