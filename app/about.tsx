import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

// I paste my profile photo URL here when I have one ready
const PROFILE_IMAGE_URL =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop';

export default function PresentationScreen() {
  const router = useRouter();
  const C = useTheme();
  const insets = useSafeAreaInsets();

  const goToMain = () => {
    router.replace('/(tabs)');
  };

  return (
    <>
      <Stack.Screen options={{ title: 'About', headerShown: true }} />
      <ScrollView
        style={[styles.scroll, { backgroundColor: C.bg }]}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top, 8), paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.inner}>
          <Image
            source={{ uri: PROFILE_IMAGE_URL }}
            style={[styles.avatar, { borderColor: C.border }]}
          />

          <Text style={[styles.name, { color: C.textPrimary }]}>Your Name</Text>
          <Text style={[styles.meta, { color: C.accent }]}>Class / Career line</Text>

          <Text style={[styles.body, { color: C.textSecondary }]}>
            This app is a Safe Location Logger built with Expo Router and an Express REST API. I
            save places, tag them as safe or unsafe, and get alerts when I am near an
            unsafe spot.
          </Text>

          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: C.accent }]}
            onPress={goToMain}
            activeOpacity={0.85}
          >
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>

          <Text style={[styles.hint, { color: C.textMuted }]}>to the good stuff</Text>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  inner: {
    alignItems: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    marginBottom: 22,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  meta: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 22,
  },
  body: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
  },
  backBtn: {
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  backBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    marginTop: 12,
    fontSize: 13,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
