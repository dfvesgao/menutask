import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { getWeekDetail, type WeekDetail } from '@/db/history';
import { MENU_DAYS, weekLabel } from '@/domain/week';
import { showError } from '@/hooks/showError';
import { colors, fontSize, spacing } from '@/theme';

/** Una semana anterior, solo para consultarla. */
export default function SemanaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const [week, setWeek] = useState<WeekDetail | null>(null);

  useEffect(() => {
    getWeekDetail(db, Number(id)).then(setWeek).catch(showError);
  }, [db, id]);

  const menuDays = MENU_DAYS.filter(({ day }) => week?.menu[day]);

  return (
    <Screen
      title={week ? weekLabel(week.startsOn) : 'Semana'}
      edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        {week?.stores.map((store) => (
          <Card key={store.id} title={store.name}>
            {store.items.map((item) => {
              const bought = item.checked_at !== null;
              return (
                <View
                  key={item.id}
                  style={styles.item}
                  accessible
                  accessibilityLabel={`${item.text}, ${bought ? 'comprado' : 'sin comprar'}`}>
                  <SymbolView
                    name={
                      bought
                        ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
                        : { ios: 'circle', android: 'radio_button_unchecked' }
                    }
                    size={20}
                    tintColor={bought ? colors.accent : colors.textMuted}
                  />
                  <Text style={styles.text}>{item.text}</Text>
                  {item.quantity && <Text style={styles.muted}>{item.quantity}</Text>}
                </View>
              );
            })}
          </Card>
        ))}
        {week && menuDays.length > 0 && (
          <Card title="Menú">
            {menuDays.map(({ day, name }) => (
              <View key={day}>
                <Text style={styles.dayName}>{name}</Text>
                <Text style={styles.text}>{week.menu[day]}</Text>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
      <View style={styles.actions}>
        <Button label="Volver" secondary onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.sm, paddingBottom: spacing.md },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { flexShrink: 1, color: colors.text, fontSize: fontSize.body },
  muted: { color: colors.textMuted, fontSize: fontSize.body },
  dayName: { color: colors.textMuted, fontSize: fontSize.small },
  actions: { paddingVertical: spacing.sm },
});
