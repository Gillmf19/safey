// I added elevation shadows and entrance animations so cards feel layered
// and alive when they appear, without touching any of the CRUD logic.

import { View, Text, TextInput, StyleSheet, Linking } from 'react-native';
import { useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { LocationDisplay } from '@/components/LocationDisplay';
import { PressableScale } from '@/components/ui/PressableScale';
import { useTheme } from '@/hooks/use-theme';
import type { LocationEntry, LocationType } from '@/hooks/use-locations';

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

const TYPE_LABELS: Record<LocationType, string> = {
  safe:     'Safe',
  unsafe:   'Unsafe',
  favorite: 'Favorite',
};

type Props = {
  item: LocationEntry;
  index?: number;
  onDelete: () => void;
  onUpdate: (newLabel: string) => void;
  onUpdateType: (type: LocationType) => void;
};

export function AddressCard({ item, index = 0, onDelete, onUpdate, onUpdateType }: Props) {
  const C = useTheme();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.label);

  // I default to 'safe' in case the entry was saved before the type field was added
  const type = item.type ?? 'safe';
  const borderColor = TYPE_COLORS[type];

  const confirmEdit = () => {
    onUpdate(draft.trim() || 'Unnamed Location');
    setEditing(false);
  };

  const cancelEdit = () => {
    setDraft(item.label);
    setEditing(false);
  };

  // I open Google Maps with the saved coordinates using a deep link
  const openInMaps = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`;
    Linking.openURL(url);
  };

  // I stagger each card's entrance by its list index so they cascade in smoothly
  return (
    <Animated.View entering={FadeInUp.duration(350).delay(index * 80).springify()}>
      <View style={[styles.card, { backgroundColor: C.surface, borderColor }]}>
        {/* Header: editable label + edit/delete actions */}
        <View style={styles.header}>
          {editing ? (
            <TextInput
              style={[styles.editInput, { color: C.textPrimary, borderColor: C.accent, backgroundColor: C.bg }]}
              value={draft}
              onChangeText={setDraft}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={confirmEdit}
            />
          ) : (
            <View style={styles.labelRow}>
              <MaterialIcons name={TYPE_ICONS[type]} size={16} color={borderColor} />
              <Text style={[styles.label, { color: C.textPrimary }]} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            {editing ? (
              <>
                <PressableScale style={styles.actionBtn} onPress={confirmEdit}>
                  <MaterialIcons name="check" size={18} color={C.success} />
                </PressableScale>
                <PressableScale style={styles.actionBtn} onPress={cancelEdit}>
                  <MaterialIcons name="close" size={18} color={C.textMuted} />
                </PressableScale>
              </>
            ) : (
              <>
                <PressableScale style={styles.actionBtn} onPress={() => { setDraft(item.label); setEditing(true); }}>
                  <MaterialIcons name="edit" size={16} color={C.accent} />
                </PressableScale>
                <PressableScale style={styles.actionBtn} onPress={onDelete}>
                  <MaterialIcons name="delete-outline" size={16} color={C.danger} />
                </PressableScale>
              </>
            )}
          </View>
        </View>

        {/* Type toggle — tapping a pill updates the type via onUpdateType */}
        <View style={styles.typeRow}>
          {(Object.keys(TYPE_LABELS) as LocationType[]).map(t => {
            const active = type === t;
            return (
              <PressableScale
                key={t}
                style={[
                  styles.typePill,
                  { borderColor: TYPE_COLORS[t] },
                  active && { backgroundColor: TYPE_COLORS[t] },
                ]}
                onPress={() => onUpdateType(t)}
              >
                <MaterialIcons
                  name={TYPE_ICONS[t]}
                  size={11}
                  color={active ? '#fff' : TYPE_COLORS[t]}
                />
                <Text style={[styles.typePillText, { color: active ? '#fff' : TYPE_COLORS[t] }]}>
                  {TYPE_LABELS[t]}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        <LocationDisplay lat={item.lat} lon={item.lon} />
        <Text style={[styles.address, { color: C.textSecondary }]}>{item.address}</Text>

        {/* Open in Maps uses Linking to launch Google Maps with the saved coords */}
        <PressableScale style={[styles.mapsBtn, { borderColor: C.border }]} onPress={openInMaps}>
          <MaterialIcons name="map" size={14} color={C.textMuted} />
          <Text style={[styles.mapsBtnText, { color: C.textMuted }]}>Open in Maps</Text>
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 2,
    // I add a subtle shadow so cards feel elevated off the background
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  labelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  editInput: {
    flex: 1,
    borderBottomWidth: 1,
    fontSize: 15,
    paddingVertical: 3,
    paddingHorizontal: 4,
    borderRadius: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 2,
  },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  address: {
    fontSize: 13,
    marginTop: 8,
    lineHeight: 19,
  },
  mapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  mapsBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
