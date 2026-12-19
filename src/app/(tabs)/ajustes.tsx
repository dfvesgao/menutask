import { ScrollView } from 'react-native';

import { GeminiSettings } from '@/components/GeminiSettings';
import { Screen } from '@/components/Screen';

export default function AjustesScreen() {
  return (
    <Screen title="Ajustes">
      <ScrollView keyboardShouldPersistTaps="handled">
        <GeminiSettings />
      </ScrollView>
    </Screen>
  );
}
