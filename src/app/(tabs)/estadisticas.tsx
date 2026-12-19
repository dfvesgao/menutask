import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function EstadisticasScreen() {
  return (
    <Screen title="Estadísticas">
      <EmptyState message="Aquí verás qué compras más y cada cuánto." />
    </Screen>
  );
}
