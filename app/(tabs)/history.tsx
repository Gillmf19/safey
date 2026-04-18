import { View, Text, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from '@/hooks/use-theme';
import { useLocations } from '@/hooks/use-locations';
import { GradientScreen } from '@/components/ui/GradientScreen';
import { AddressCard } from '@/components/AddressCard';

export default function HistoryTab() {
  const C = useTheme();
  const { locations, remove, updateLabel, updateType } = useLocations();

  const s = makeStyles(C);

  return (
    // I wrap the entire screen in a gradient for visual consistency across tabs
    <GradientScreen>
      <ScrollView style={s.container} contentContainerStyle={s.content}>
        <Animated.View entering={FadeInUp.duration(400)}>
          <Text style={s.title}>History</Text>
          <Text style={s.subtitle}>
            {locations.length === 0
              ? 'No saved locations yet.'
              : `${locations.length} saved location${locations.length === 1 ? '' : 's'}`}
          </Text>
        </Animated.View>

        {locations.length === 0 ? (
          <Animated.View entering={FadeInUp.duration(400).delay(100)} style={s.emptyBox}>
            <MaterialIcons name="place" size={44} color={C.textMuted} />
            <Text style={s.emptyText}>
              Head to the Home tab and capture your first location.
            </Text>
          </Animated.View>
        ) : (
          <View style={s.list}>
            {/* I pass the index so each card staggers its entrance animation */}
            {locations.map((item, i) => (
              <AddressCard
                key={item.id}
                item={item}
                index={i}
                onDelete={() => remove(item.id)}
                onUpdate={(newLabel) => updateLabel(item.id, newLabel)}
                // I pass updateType so the user can change a card's tag directly from the list
                onUpdateType={(type) => updateType(item.id, type)}
              />
            ))}
          </View>
        )}

        {/* Future feature placeholder — routing logic not yet implemented */}
        <Animated.View entering={FadeInUp.duration(400).delay(200)}>
          <View style={[s.futureBanner, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={[s.futureIconWrap, { backgroundColor: C.primary }]}>
              <MaterialIcons name="alt-route" size={20} color={C.accent} />
            </View>
            <View style={s.futureText}>
              <Text style={[s.futureTitle, { color: C.textPrimary }]}>Coming Soon</Text>
              <Text style={[s.futureDesc, { color: C.textMuted }]}>
                Safer route navigation — automatically avoid unsafe areas
              </Text>
            </View>
          </View>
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
      letterSpacing: 0.2,
    },
    subtitle: {
      fontSize: 13,
      color: C.textMuted,
      marginTop: 4,
      marginBottom: 24,
    },
    list: {
      gap: 0,
    },
    emptyBox: {
      alignItems: 'center',
      paddingVertical: 60,
      gap: 12,
    },
    emptyText: {
      fontSize: 14,
      color: C.textMuted,
      textAlign: 'center',
      lineHeight: 22,
      maxWidth: 240,
    },
    futureBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      borderRadius: 16,
      padding: 18,
      marginTop: 28,
      borderWidth: 1,
      borderStyle: 'dashed',
    },
    futureIconWrap: {
      width: 42,
      height: 42,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    futureText: {
      flex: 1,
    },
    futureTitle: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 2,
    },
    futureDesc: {
      fontSize: 12,
      lineHeight: 17,
    },
  });
}
