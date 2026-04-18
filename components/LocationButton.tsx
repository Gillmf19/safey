// I replaced TouchableOpacity with PressableScale so the button has a
// satisfying press-down animation, and added a location icon for visual weight.

import { Text, ActivityIndicator, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTheme } from '@/hooks/use-theme';
import { PressableScale } from '@/components/ui/PressableScale';

type Props = {
  onPress: () => void;
  loading?: boolean;
};

export function LocationButton({ onPress, loading = false }: Props) {
  const C = useTheme();

  return (
    <PressableScale
      style={[styles.btn, { backgroundColor: C.accent, opacity: loading ? 0.65 : 1 }]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <MaterialIcons name="my-location" size={18} color="#fff" />
          <Text style={styles.label}>Get Current Location</Text>
        </>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  label: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
