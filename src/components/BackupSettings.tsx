import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { BackupError, createBackup, parseBackup, restoreBackup, type Backup } from '@/db/backup';
import { isoDate } from '@/domain/week';
import { showError } from '@/hooks/showError';
import { colors, fontSize, spacing } from '@/theme';

import { Button } from './Button';

/** Escribe la copia en un archivo temporal. Solo se conserva la última. */
async function writeBackupFile(backup: Backup): Promise<File> {
  const folder = new Directory(Paths.cache, 'copias');
  if (folder.exists) folder.delete();
  folder.create();
  const file = new File(folder, `lista-compra-${isoDate(new Date())}.json`);
  await file.write(JSON.stringify(backup));
  return file;
}

function confirmRestore(backup: Backup): Promise<boolean> {
  const { weeks, items } = backup.tables;
  return new Promise((resolve) => {
    Alert.alert(
      '¿Restaurar esta copia?',
      `Es del ${isoDate(new Date(backup.createdAt))}: ${weeks.length} semanas y ${items.length} productos en listas. Sustituye todo lo que hay ahora en la app.`,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Restaurar', style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

/** Guardar y recuperar todos los datos en un archivo JSON. */
export function BackupSettings() {
  const db = useSQLiteContext();
  const [busy, setBusy] = useState(false);

  const run = (action: () => Promise<void>) => {
    setBusy(true);
    action()
      .catch((error) => {
        if (error instanceof BackupError) Alert.alert('Copia de seguridad', error.message);
        else showError(error);
      })
      .finally(() => setBusy(false));
  };

  const save = async () => {
    const file = await writeBackupFile(await createBackup(db));
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Guardar la copia',
    });
  };

  const restore = async () => {
    const picked = await File.pickFileAsync();
    if (picked.canceled) return;
    const backup = parseBackup(await picked.result.text());
    if (!(await confirmRestore(backup))) return;
    await restoreBackup(db, backup);
    Alert.alert('Copia restaurada');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Copia de seguridad</Text>
      <Text style={styles.note}>
        Un archivo con tus listas, menús y sitios. Guárdalo fuera del teléfono, por ejemplo en
        Drive. No incluye la clave de Gemini.
      </Text>
      <Button label="Crear una copia" disabled={busy} onPress={() => run(save)} />
      <Button label="Restaurar una copia" secondary disabled={busy} onPress={() => run(restore)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  heading: { color: colors.text, fontSize: fontSize.section, fontWeight: '700' },
  note: { color: colors.textMuted, fontSize: fontSize.small, lineHeight: 20 },
});
