// I added a subtle shadow and a fade-in entrance animation so these
// horizontal cards feel more polished as they appear.

import { View, Text, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useTheme } from '@/hooks/use-theme';
import { PressableScale } from '@/components/ui/PressableScale';
import type { LocationEntry, LocationType } from '@/hooks/use-locations';

// I reuse the same type colors as AddressCard for visual consistency
const TYPE_COLORS: Record<LocationType, string> = {
  safe:     '#6BA292',
  unsafe:   '#CC0055',
  favorite: '#4A90E2',
};

const TYPE_ICONS: Record<LocationType, React.ComponentProps<typeof MaterialIcons>['name']> = {
  safe:     'check-circle',
  unsafe:   'warning',
  favorite: 'star',
};

type Props = {
  item: LocationEntry;
  index?: number;
  onPress: () => void;
};

export function PinnedCard({ item, index = 0, onPress }: Props) {
  const C = useTheme();
  const type = item.type ?? 'safe';
  const typeColor = TYPE_COLORS[type];

  // I stagger the horizontal cards so they slide in from the right one after another
  return (
    <Animated.View entering={FadeInRight.duration(350).delay(index * 80)}>
      <PressableScale
        style={[styles.card, { backgroundColor: C.surface, borderColor: typeColor }]}
        onPress={onPress}
      >
        <View style={[styles.iconWrap, { backgroundColor: C.primary }]}>
          <MaterialIcons name={TYPE_ICONS[type]} size={16} color={typeColor} />
        </View>
        <Text style={[styles.label, { color: C.textPrimary }]} numberOfLines={1}>
          {item.label}
        </Text>
        <Text style={[styles.address, { color: C.textSecondary }]} numberOfLines={2}>
          {item.address}
        </Text>
        <Text style={[styles.coords, { color: C.textMuted }]} numberOfLines={1}>
          {item.lat.toFixed(4)}, {item.lon.toFixed(4)}
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 162,
    borderRadius: 16,
    padding: 14,
    marginRight: 12,
    borderWidth: 2,
    gap: 5,
    // I add a subtle shadow to lift the card off the surface
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  address: {
    fontSize: 12,
    lineHeight: 17,
  },
  coords: {
    fontSize: 11,
    marginTop: 2,
  },
});
