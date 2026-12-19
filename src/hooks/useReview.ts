import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { getShoppingList, saveDraft, type StoreSection } from '@/db/items';
import { getMenu } from '@/db/menu';
import type { Db } from '@/db/types';
import { ensureWeek } from '@/db/weeks';
import { buildDraft, type Draft } from '@/domain/review';
import { weekStart } from '@/domain/week';
import { getReader } from '@/reader';
import { deletePhotoCopies } from '@/reader/cleanup';
import { ReaderError, type Photo } from '@/reader/types';

type State =
  | { status: 'reading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; weekId: number; stores: StoreSection[]; draft: Draft };

async function readPhoto(db: Db, photo: Photo): Promise<State> {
  const weekId = await ensureWeek(db, weekStart(new Date()));
  const stores = await getShoppingList(db, weekId);
  const reader = await getReader();
  const reading = await reader.read(photo, { knownStores: stores.map((store) => store.name) });
  const fallback = stores.find((store) => store.is_fixed) ?? stores[0];
  const draft = buildDraft(reading, {
    stores,
    fallbackStoreId: fallback.id,
    menu: await getMenu(db, weekId),
  });
  if (draft.items.length === 0 && draft.menu.length === 0) {
    return { status: 'error', message: 'No he encontrado nada escrito en la foto.' };
  }
  return { status: 'ready', weekId, stores, draft };
}

/** Lee una foto y guarda el borrador mientras se corrige. Nada llega a la lista hasta `save`. */
export function useReview({ uri, width, height }: Photo) {
  const db = useSQLiteContext();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ status: 'reading' });

  useEffect(() => {
    let current = true;
    readPhoto(db, { uri, width, height })
      .catch((error): State => {
        if (!(error instanceof ReaderError)) console.error(error);
        const message = error instanceof ReaderError ? error.message : 'No se pudo leer la foto.';
        return { status: 'error', message };
      })
      .then((next) => {
        if (current) setState(next);
      });
    return () => {
      current = false;
    };
  }, [db, uri, width, height, attempt]);

  // Al salir, y no antes: reintentar necesita la foto.
  useEffect(
    () => () => {
      try {
        deletePhotoCopies();
      } catch (error) {
        console.error(error);
      }
    },
    [],
  );

  const retry = () => {
    setState({ status: 'reading' });
    setAttempt(attempt + 1);
  };
  const setDraft = (draft: Draft) =>
    setState((current) => (current.status === 'ready' ? { ...current, draft } : current));
  const save = async () => {
    if (state.status === 'ready') await saveDraft(db, state.weekId, state.draft);
  };

  return { state, retry, setDraft, save };
}
