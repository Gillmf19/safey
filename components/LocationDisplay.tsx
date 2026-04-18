import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  lat: number;
  lon: number;
};

export function LocationDisplay({ lat, lon }: Props) {
  const C = useTheme();

  return (
    <View style={styles.row}>
      {(['LAT', 'LON'] as const).map((key, i) => (
        <View key={key} style={[styles.chip, { backgroundColor: C.bg, borderColor: C.border }]}>
          <Text style={[styles.chipLabel, { color: C.textMuted }]}>{key}</Text>
          <Text style={[styles.chipValue, { color: C.textSecondary }]}>
            {(i === 0 ? lat : lon)?.toFixed(6)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  chipLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  chipValue: {
    fontSize: 13,
  },
});
