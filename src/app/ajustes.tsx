import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';

export default function AjustesScreen() {
  return (
    <Screen title="Ajustes">
      <EmptyState message="Aquí irán la clave de Gemini, los sitios y los productos." />
    </Screen>
  );
}
