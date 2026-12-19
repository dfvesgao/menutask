import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function EstadisticasScreen() {
  return (
    <Screen title="Estadísticas">
      <EmptyState
        icon={{ ios: 'chart.bar', android: 'bar_chart' }}
        message="Aquí verás qué compras más y cada cuánto."
      />
    </Screen>
  );
}
