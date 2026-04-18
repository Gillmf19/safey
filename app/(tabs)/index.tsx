import {
  View, Text, ScrollView, TextInput,
  StyleSheet, Alert,
} from 'react-native';
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';
import { useLocations } from '@/hooks/use-locations';
import type { LocationType } from '@/hooks/use-locations';
import { GradientScreen } from '@/components/ui/GradientScreen';
import { PressableScale } from '@/components/ui/PressableScale';
import { LocationButton } from '@/components/LocationButton';
import { LocationDisplay } from '@/components/LocationDisplay';
import { PinnedCard } from '@/components/PinnedCard';
import { useAuth } from '@/hooks/use-auth';
import { apiUrl } from '@/constants/api';

// I map each type to the same colors used across AddressCard and PinnedCard
const TYPE_COLORS: Record<LocationType, string> = {
  safe:     '#6BA292',
  unsafe:   '#CC0055',
  favorite: '#4A90E2',
};

const TYPE_LABELS: Record<LocationType, string> = {
  safe:     'Safe',
  unsafe:   'Unsafe',
  favorite: 'Favorite',
};

const TYPE_ICONS: Record<LocationType, React.ComponentProps<typeof MaterialIcons>['name']> = {
  safe:     'check-circle',
  unsafe:   'warning',
  favorite: 'star',
};

type CurrentLocation = { lat: number; lon: number; address: string };

function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function resolveAddress(
  lat: number,
  lon: number,
  authHeader: string | null
): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authHeader) headers.Authorization = authHeader;
    const res = await fetch(apiUrl('/api/location'), {
      method: 'POST',
      headers,
      body: JSON.stringify({ lat, lon }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data.address) return data.address;
    }
  } catch { /* fall through to device geocoding */ }

  // Fallback: use the device's native reverse geocoding (always works)
  const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
  if (!results.length) return 'Address not found';
  const g = results[0];
  return [g.streetNumber, g.street, g.city, g.region, g.country].filter(Boolean).join(', ');
}

export default function HomeTab() {
  const C = useTheme();
  const router = useRouter();
  const { token } = useAuth();
  const { locations, add } = useLocations();

  const [current, setCurrent] = useState<CurrentLocation | null>(null);
  const [label, setLabel] = useState('');
  // I default new locations to 'safe' until the user changes it
  const [locationType, setLocationType] = useState<LocationType>('safe');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // I store the map region so the mini map always shows the user's latest position
  const [mapRegion, setMapRegion] = useState<{
    latitude: number; longitude: number;
    latitudeDelta: number; longitudeDelta: number;
  } | null>(null);

  // I grab an initial position on mount so the map has something to show right away
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getLastKnownPositionAsync();
      if (loc) {
        setMapRegion({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    })();
  }, []);

  const getLocation = async () => {
    setLoading(true);
    setError('');

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission was denied.');
        return;
      }

      // Race GPS against a 15 second timeout so we never hang forever
      const loc = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('GPS timed out. Check that location is enabled.')), 15000)
        ),
      ]);

      const { latitude: lat, longitude: lon } = loc.coords;

      // I check if the user is near any unsafe location before showing the preview
      const nearbyUnsafe = locations.filter(
        l => l.type === 'unsafe' && getDistanceMeters(lat, lon, l.lat, l.lon) <= 100
      );
      if (nearbyUnsafe.length > 0) {
        Alert.alert(
          '⚠️ Unsafe Area Nearby',
          `You are approaching an unsafe location: "${nearbyUnsafe[0].label}"`,
          [{ text: 'OK' }]
        );
      }

      // I update the map to center on the new position
      setMapRegion({
        latitude: lat, longitude: lon,
        latitudeDelta: 0.01, longitudeDelta: 0.01,
      });

      // Show coordinates immediately, resolve address in background
      setCurrent({ lat, lon, address: 'Looking up address…' });
      setLabel('');
      setLocationType('safe');

      const authHeader = token ? `Bearer ${token}` : null;
      const address = await resolveAddress(lat, lon, authHeader);
      setCurrent(prev => prev ? { ...prev, address } : null);

    } catch (err: any) {
      setError(err.message ?? 'Something went wrong.');
      setCurrent(null);
    } finally {
      setLoading(false);
    }
  };

  const saveLocation = async () => {
    if (!current) return;
    await add({
      lat: current.lat,
      lon: current.lon,
      address: current.address,
      label: label.trim() || 'Unnamed Location',
      type: locationType,
    });

    setCurrent(null);
    setLabel('');
    setLocationType('safe');
  };

  const recent = locations.slice(0, 6);
  const s = makeStyles(C);

  return (
    // I wrap the entire screen in a gradient background for a polished look
    <GradientScreen>
      <ScrollView style={s.container} contentContainerStyle={s.content}>
        {/* I animate the header to fade in on mount */}
        <Animated.View entering={FadeInUp.duration(400)}>
          <Text style={s.title}>Location Logger</Text>
          <Text style={s.subtitle}>Capture and label your current position.</Text>
        </Animated.View>

        {/* I embed a lightweight Leaflet map via WebView so it works in Expo Go */}
        {mapRegion && (
          <Animated.View entering={FadeInUp.duration(400).delay(100)}>
            <View style={s.mapCard}>
              <WebView
                style={s.map}
                scrollEnabled={false}
                originWhitelist={['*']}
                source={{ html: `
                  <html><head>
                  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
                  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
                  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
                  <style>html,body,#map{margin:0;padding:0;width:100%;height:100%}</style>
                  </head><body>
                  <div id="map"></div>
                  <script>
                    var map=L.map('map',{zoomControl:false,attributionControl:false,dragging:false,scrollWheelZoom:false}).setView([${mapRegion.latitude},${mapRegion.longitude}],15);
                    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
                    L.marker([${mapRegion.latitude},${mapRegion.longitude}]).addTo(map);
                  </script>
                  </body></html>
                ` }}
              />
              <View style={s.mapLabelRow}>
                <MaterialIcons name="my-location" size={14} color={C.accent} />
                <Text style={s.mapLabelText}>Your current area</Text>
              </View>
            </View>
          </Animated.View>
        )}

        <Animated.View entering={FadeInUp.duration(400).delay(mapRegion ? 200 : 100)}>
          <LocationButton onPress={getLocation} loading={loading} />
        </Animated.View>

        {!!error && (
          <Animated.View entering={FadeInUp.duration(300)} style={s.errorBox}>
            <MaterialIcons name="error-outline" size={16} color={C.danger} />
            <Text style={s.errorText}>{error}</Text>
          </Animated.View>
        )}

        {current && (
          <Animated.View entering={FadeInUp.duration(400)} style={s.previewCard}>
            <Text style={s.previewChip}>CURRENT LOCATION</Text>
            <LocationDisplay lat={current.lat} lon={current.lon} />
            <Text style={s.addressText}>{current.address}</Text>

            <TextInput
              style={s.input}
              placeholder="Label  (e.g. Home, Work…)"
              placeholderTextColor={C.textMuted}
              value={label}
              onChangeText={setLabel}
            />

            {/* Type selector — the user picks how to tag this location before saving */}
            <View style={s.typeRow}>
              {(Object.keys(TYPE_LABELS) as LocationType[]).map(t => {
                const active = locationType === t;
                return (
                  <PressableScale
                    key={t}
                    style={[
                      s.typePill,
                      { borderColor: TYPE_COLORS[t] },
                      active && { backgroundColor: TYPE_COLORS[t] },
                    ]}
                    onPress={() => setLocationType(t)}
                  >
                    <MaterialIcons
                      name={TYPE_ICONS[t]}
                      size={12}
                      color={active ? '#fff' : TYPE_COLORS[t]}
                    />
                    <Text style={[s.typePillText, { color: active ? '#fff' : TYPE_COLORS[t] }]}>
                      {TYPE_LABELS[t]}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>

            <View style={s.previewActions}>
              <PressableScale style={[s.saveBtn, { backgroundColor: TYPE_COLORS[locationType] }]} onPress={saveLocation}>
                <MaterialIcons name="bookmark-add" size={16} color="#fff" />
                <Text style={s.saveBtnText}>Save to History</Text>
              </PressableScale>
              <PressableScale style={s.discardBtn} onPress={() => setCurrent(null)}>
                <MaterialIcons name="close" size={16} color={C.textMuted} />
              </PressableScale>
            </View>
          </Animated.View>
        )}

        {/* Recent locations — horizontal scroll */}
        <Animated.View entering={FadeInUp.duration(400).delay(200)}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Recent</Text>
            {locations.length > 0 && (
              <PressableScale onPress={() => router.navigate('/(tabs)/history')}>
                <Text style={s.viewAll}>View all →</Text>
              </PressableScale>
            )}
          </View>

          {recent.length === 0 ? (
            <View style={s.emptyRecent}>
              <MaterialIcons name="place" size={28} color={C.textMuted} style={{ marginBottom: 8 }} />
              <Text style={s.emptyText}>Your saved locations will appear here.</Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.pinnedList}
            >
              {recent.map((item, i) => (
                <PinnedCard
                  key={item.id}
                  item={item}
                  index={i}
                  onPress={() => router.navigate('/(tabs)/history')}
                />
              ))}
            </ScrollView>
          )}
        </Animated.View>
      </ScrollView>
    </GradientScreen>
  );
}

function makeStyles(C: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    content:   { padding: 20, paddingTop: 64, paddingBottom: 48 },

    title: {
      fontSize: 28,
      fontWeight: '800',
      color: C.textPrimary,
      textAlign: 'center',
      letterSpacing: 0.2,
    },
    subtitle: {
      fontSize: 13,
      color: C.textMuted,
      textAlign: 'center',
      marginTop: 6,
    },
    mapCard: {
      marginTop: 20,
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: C.border,
      backgroundColor: C.surface,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    map: {
      width: '100%',
      height: 180,
    },
    mapLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    mapLabelText: {
      fontSize: 12,
      fontWeight: '600',
      color: C.textMuted,
    },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: C.surfaceAlt,
      borderRadius: 12,
      padding: 14,
      marginTop: 16,
      borderLeftWidth: 3,
      borderLeftColor: C.danger,
    },
    errorText: { color: C.danger, fontSize: 13, flex: 1 },

    previewCard: {
      backgroundColor: C.surface,
      borderRadius: 18,
      padding: 18,
      marginTop: 20,
      borderWidth: 1,
      borderColor: C.primary,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    previewChip: {
      fontSize: 10,
      fontWeight: '800',
      color: C.accent,
      letterSpacing: 1.4,
      marginBottom: 12,
    },
    addressText: {
      fontSize: 14,
      color: C.textSecondary,
      marginTop: 8,
      marginBottom: 14,
      lineHeight: 20,
    },
    input: {
      backgroundColor: C.bg,
      borderWidth: 1,
      borderColor: C.border,
      borderRadius: 12,
      padding: 13,
      fontSize: 14,
      color: C.textPrimary,
      marginBottom: 12,
    },
    typeRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    typePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1,
    },
    typePillText: {
      fontSize: 12,
      fontWeight: '700',
    },
    previewActions: {
      flexDirection: 'row',
      gap: 10,
    },
    saveBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      padding: 14,
      borderRadius: 12,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
    },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    discardBtn: {
      backgroundColor: C.surfaceAlt,
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 18,
    },

    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 36,
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: C.textMuted,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    viewAll: {
      fontSize: 13,
      color: C.accent,
      fontWeight: '600',
    },
    pinnedList: {
      paddingBottom: 4,
    },
    emptyRecent: {
      backgroundColor: C.surface,
      borderRadius: 16,
      padding: 28,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: C.border,
      borderStyle: 'dashed',
    },
    emptyText: {
      color: C.textMuted,
      fontSize: 13,
      textAlign: 'center',
    },
  });
}
