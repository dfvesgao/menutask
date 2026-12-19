import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { ensureWeek } from '@/db/weeks';
import { weekDay, weekStart } from '@/domain/week';

import { showError } from './showError';

/** `today` va de 1 (lunes) a 7 (domingo). */
export type Week = { id: number; startsOn: string; today: number };

/**
 * La semana actual. Se recalcula al volver a la app, por si ya es otro día, y al volver a la
 * pantalla, por si se ha restaurado una copia.
 */
export function useWeek(): Week | null {
  const db = useSQLiteContext();
  const [week, setWeek] = useState<Week | null>(null);

  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        const now = new Date();
        const startsOn = weekStart(now);
        ensureWeek(db, startsOn)
          .then((id) => setWeek({ id, startsOn, today: weekDay(now) }))
          .catch(showError);
      };
      refresh();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => subscription.remove();
    }, [db]),
  );

  return week;
}
