import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { ensureWeek } from '@/db/weeks';
import { weekStart } from '@/domain/week';

import { showError } from './showError';

/**
 * Id de la semana actual. Se recalcula al volver a la app, por si ya es lunes, y al volver a la
 * pantalla, por si se ha restaurado una copia.
 */
export function useWeekId(): number | null {
  const db = useSQLiteContext();
  const [weekId, setWeekId] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        ensureWeek(db, weekStart(new Date())).then(setWeekId).catch(showError);
      };
      refresh();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => subscription.remove();
    }, [db]),
  );

  return weekId;
}
