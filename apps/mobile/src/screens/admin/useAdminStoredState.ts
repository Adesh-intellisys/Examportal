import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useAdminStoredState<T>(key: string, initialValue: T): [T, (value: T | ((current: T) => T)) => void, boolean] {
  const [value, setValue] = useState(initialValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(key).then((stored) => {
      if (!mounted) return;
      if (stored !== null) {
        try { setValue(JSON.parse(stored) as T); } catch { /* Keep defaults when saved data is invalid. */ }
      }
      setReady(true);
    }).catch(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, [key]);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => undefined);
  }, [key, ready, value]);

  return [value, setValue, ready];
}
