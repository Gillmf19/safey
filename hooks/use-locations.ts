import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { apiUrl } from '@/constants/api';
import { useAuth } from '@/hooks/use-auth';

const STORAGE_KEY = 'location_history';

export type LocationType = 'safe' | 'unsafe' | 'favorite';

export type LocationEntry = {
  id: string;
  lat: number;
  lon: number;
  address: string;
  label: string;
  type: LocationType;
  savedAt: number;
};

function mapServerRow(row: {
  id: number;
  lat: number;
  lon: number;
  address: string;
  label: string;
  type: LocationType;
  savedAt: number;
}): LocationEntry {
  return {
    id: String(row.id),
    lat: row.lat,
    lon: row.lon,
    address: row.address,
    label: row.label,
    type: row.type,
    savedAt: row.savedAt,
  };
}

export function useLocations() {
  const { token } = useAuth();
  const [locations, setLocations] = useState<LocationEntry[]>([]);

  const load = useCallback(async () => {
    if (token) {
      try {
        const res = await fetch(apiUrl('/api/locations'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const list = (data.locations ?? []).map(mapServerRow);
          setLocations(list);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
          return;
        }
      } catch {
        /* fallback below */
      }
    }

    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setLocations([]);
      return;
    }

    const parsed = JSON.parse(raw) as any[];
    const migrated: LocationEntry[] = parsed.map(e => ({ type: 'safe', ...e }));
    setLocations(migrated);
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const persistLocal = async (list: LocationEntry[]) => {
    setLocations(list);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const add = async (entry: Omit<LocationEntry, 'id' | 'savedAt'>) => {
    if (token) {
      try {
        const res = await fetch(apiUrl('/api/locations'), {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            lat: entry.lat,
            lon: entry.lon,
            address: entry.address,
            label: entry.label,
            type: entry.type,
          }),
        });
        const row = await res.json();
        if (res.ok) {
          await load();
          return mapServerRow(row);
        }
      } catch {
        /* offline fallback */
      }
    }

    const newEntry: LocationEntry = {
      ...entry,
      id: Date.now().toString(),
      savedAt: Date.now(),
    };
    await persistLocal([newEntry, ...locations]);
    return newEntry;
  };

  const remove = async (id: string) => {
    if (token && /^\d+$/.test(id)) {
      try {
        const res = await fetch(apiUrl(`/api/locations/${id}`), {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok || res.status === 204) {
          await load();
          return;
        }
      } catch {
        /* fallback */
      }
    }
    await persistLocal(locations.filter(l => l.id !== id));
  };

  const updateLabel = async (id: string, label: string) => {
    if (token && /^\d+$/.test(id)) {
      try {
        const res = await fetch(apiUrl(`/api/locations/${id}`), {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ label }),
        });
        if (res.ok) {
          await load();
          return;
        }
      } catch {
        /* fallback */
      }
    }
    await persistLocal(locations.map(l => (l.id === id ? { ...l, label } : l)));
  };

  const updateType = async (id: string, type: LocationType) => {
    if (token && /^\d+$/.test(id)) {
      try {
        const res = await fetch(apiUrl(`/api/locations/${id}`), {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ type }),
        });
        if (res.ok) {
          await load();
          return;
        }
      } catch {
        /* fallback */
      }
    }
    await persistLocal(locations.map(l => (l.id === id ? { ...l, type } : l)));
  };

  return { locations, add, remove, updateLabel, updateType };
}
