import {
  View, Text, TextInput,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { GradientScreen } from '@/components/ui/GradientScreen';
import { PressableScale } from '@/components/ui/PressableScale';
import { apiUrl } from '@/constants/api';

export default function SignupScreen() {
  const C = useTheme();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        Alert.alert('Account created!', 'You can now log in.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Signup failed', data.message || `Error ${res.status}`);
      }
    } catch {
      Alert.alert('Network error', 'Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const s = makeStyles(C);

  return (
    // I use the same gradient background for visual consistency with the login screen
    <GradientScreen>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* I animate the card the same way as login for a smooth entrance */}
        <Animated.View entering={FadeInUp.duration(500).springify()}>
          <View style={s.card}>
            <View style={s.iconCircle}>
              <MaterialIcons name="person-add" size={28} color={C.accent} />
            </View>

            <Text style={s.title}>Create Account</Text>
            <Text style={s.subtitle}>Sign up to get started</Text>

            <View style={s.inputRow}>
              <MaterialIcons name="person-outline" size={20} color={C.textMuted} />
              <TextInput
                style={s.input}
                placeholder="Username"
                placeholderTextColor={C.textMuted}
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            </View>

            <View style={s.inputRow}>
              <MaterialIcons name="lock-outline" size={20} color={C.textMuted} />
              <TextInput
                style={s.input}
                placeholder="Password"
                placeholderTextColor={C.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <PressableScale
              style={[s.primaryBtn, loading && { opacity: 0.6 }]}
              onPress={handleSignup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialIcons name="person-add" size={18} color="#fff" />
                  <Text style={s.primaryBtnText}>Create Account</Text>
                </>
              )}
            </PressableScale>

            <PressableScale
              style={s.secondaryBtn}
              onPress={() => router.back()}
            >
              <MaterialIcons name="arrow-back" size={16} color={C.accent} />
              <Text style={s.secondaryBtnText}>Back to Login</Text>
            </PressableScale>
          </View>
        </Animated.View>
      </ScrollView>
    </GradientScreen>
  );
}

function makeStyles(C: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: 'transparent' },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 28,
      paddingVertical: 40,
    },
    card: {
      backgroundColor: C.surface,
      borderRadius: 24,
      padding: 30,
      borderWidth: 1,
      borderColor: C.border,
      maxWidth: 400,
      width: '100%',
      alignSelf: 'center',
      // I add the same shadow as login for consistency
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
    },
    iconCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: C.bg,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginBottom: 16,
      borderWidth: 1,
      borderColor: C.border,
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      color: C.textPrimary,
      textAlign: 'center',
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 13,
      color: C.textMuted,
      textAlign: 'center',
      marginBottom: 28,
    },
    // I group the icon and input together to match the login screen's style
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: C.bg,
      borderWidth: 1,
      borderColor: C.border,
      borderRadius: 14,
      paddingHorizontal: 14,
      marginBottom: 14,
      gap: 10,
    },
    input: {
      flex: 1,
      paddingVertical: 15,
      fontSize: 15,
      color: C.textPrimary,
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      backgroundColor: C.accent,
      borderRadius: 14,
      padding: 16,
      marginTop: 8,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 6,
    },
    primaryBtnText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    secondaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 20,
    },
    secondaryBtnText: {
      color: C.accent,
      fontSize: 14,
      fontWeight: '600',
    },
  });
}
