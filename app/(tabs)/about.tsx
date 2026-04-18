import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { GradientScreen } from '@/components/ui/GradientScreen';
import { PressableScale } from '@/components/ui/PressableScale';

// I paste my profile photo URL here (any https image link works)
const PROFILE_IMAGE_URI =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400';

export default function PresentationScreen() {
  const C = useTheme();
  const router = useRouter();

  return (
    // I use the gradient background for consistency across all tabs
    <GradientScreen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.center}>
          {/* I animate the avatar and text to fade in from below for a polished entrance */}
          <Animated.View entering={FadeInUp.duration(450)} style={styles.center}>
            <Image
              source={{ uri: PROFILE_IMAGE_URI }}
              style={[styles.avatar, { borderColor: C.accent }]}
            />

            <Text style={[styles.name, { color: C.textPrimary }]}>Your Name</Text>
            <Text style={[styles.meta, { color: C.textMuted }]}>Computer Science · Mobile Apps</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.duration(450).delay(120)} style={styles.center}>
            <Text style={[styles.body, { color: C.textSecondary }]}>
              This app is a Safe Location Logger built with Expo Router and React Native.
              I save places, tag them as safe or unsafe, and get alerts when I am near a
              marked unsafe spot.
            </Text>

            <PressableScale
              style={[styles.backBtn, { backgroundColor: C.accent }]}
              onPress={() => router.navigate('/(tabs)/')}
            >
              <MaterialIcons name="home" size={18} color="#fff" />
              <Text style={styles.backBtnText}>Back</Text>
            </PressableScale>

            <Text style={[styles.hint, { color: C.textMuted }]}>to the good stuff</Text>
          </Animated.View>
        </View>
      </ScrollView>
    </GradientScreen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 56,
    paddingTop: 64,
  },
  center: {
    alignItems: 'center',
    maxWidth: 400,
    alignSelf: 'center',
    width: '100%',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    marginBottom: 24,
    // I add a subtle shadow to make the avatar float above the gradient
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  meta: {
    fontSize: 14,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 14,
    minWidth: 200,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  backBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  hint: {
    marginTop: 10,
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
