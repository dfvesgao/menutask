import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';

import { getMenu, setMenuEntry, type Menu } from '@/db/menu';

import { showError } from './showError';

/** Menú de una semana. Se guarda con cada letra, así no hay botón de guardar ni nada que perder. */
export function useMenu(weekId: number) {
  const db = useSQLiteContext();
  const [menu, setMenu] = useState<Menu | null>(null);
  const lastSave = useRef(Promise.resolve());

  useEffect(() => {
    getMenu(db, weekId).then(setMenu).catch(showError);
  }, [db, weekId]);

  const setDay = (day: number, text: string) => {
    setMenu((current) => ({ ...current, [day]: text }));
    // En cola: lo último que se escribió es siempre lo último que se guarda.
    lastSave.current = lastSave.current
      .then(() => setMenuEntry(db, { weekId, day, text }))
      .catch(showError);
  };

  return { menu, setDay };
}
