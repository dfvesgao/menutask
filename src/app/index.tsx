import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function ListaScreen() {
  return (
    <Screen title="Lista">
      <EmptyState message="Aquí irá la lista de esta semana." />
    </Screen>
  );
}
