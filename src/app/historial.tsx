import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function HistorialScreen() {
  return (
    <Screen title="Historial">
      <EmptyState message="Aquí verás las semanas anteriores." />
    </Screen>
  );
}
