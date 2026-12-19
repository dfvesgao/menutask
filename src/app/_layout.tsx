import { DarkTheme, ThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/theme';

/** Las cuatro pestañas. `name` es el archivo de src/app; `sf` es el icono en iOS y `md` en Android. */
export default function RootLayout() {
  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />
      <NativeTabs
        backgroundColor={colors.surface}
        indicatorColor={colors.surfaceActive}
        iconColor={{ default: colors.textMuted, selected: colors.accent }}
        labelStyle={{ default: { color: colors.textMuted }, selected: { color: colors.text } }}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Lista</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="checklist" md="checklist" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="historial">
          <NativeTabs.Trigger.Label>Historial</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="clock" md="history" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="estadisticas">
          <NativeTabs.Trigger.Label>Estadísticas</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="chart.bar" md="bar_chart" />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="ajustes">
          <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </ThemeProvider>
  );
}
