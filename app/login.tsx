import {
  View, Text, TextInput,
  StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth';
import { GradientScreen } from '@/components/ui/GradientScreen';
import { PressableScale } from '@/components/ui/PressableScale';
import { apiUrl } from '@/constants/api';

export default function LoginScreen() {
  const C = useTheme();
  const router = useRouter();
  const { setToken } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // I send the login request to the Express backend and store the JWT token
  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        // I save the token so all screens can use it for authenticated requests
        setToken(data.token);
        router.replace('/(tabs)');
      } else {
        Alert.alert('Login failed', data.message || 'Invalid credentials.');
      }
    } catch {
      Alert.alert('Network error', 'Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const s = makeStyles(C);

  return (
    // I use a gradient background so the login screen feels premium and consistent
    <GradientScreen>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* I animate the entire card with a fade-in + slide-up for a smooth entrance */}
        <Animated.View entering={FadeInUp.duration(500).springify()}>
          <View style={s.card}>
            <View style={s.iconCircle}>
              <MaterialIcons name="lock-open" size={28} color={C.accent} />
            </View>

            <Text style={s.title}>Welcome Back</Text>
            <Text style={s.subtitle}>Log in to continue</Text>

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
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialIcons name="login" size={18} color="#fff" />
                  <Text style={s.primaryBtnText}>Login</Text>
                </>
              )}
            </PressableScale>

            <PressableScale
              style={s.secondaryBtn}
              onPress={() => router.push('/signup')}
            >
              <Text style={s.secondaryBtnText}>Go to Signup</Text>
              <MaterialIcons name="arrow-forward" size={16} color={C.accent} />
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
      // I add a shadow to make the card feel elevated on the gradient background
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
    // I group the icon and input together so the field looks like one cohesive element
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
