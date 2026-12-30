import { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  MotionSelect,
  type MotionSelectHandle,
} from 'react-native-motion-select';

import { cities } from '../options';
import { colors, space, useScreenPadding } from '../theme';

export function RowsAndControl() {
  const [city, setCity] = useState<string | null>('LIS');
  const [isOpen, setIsOpen] = useState(false);
  const select = useRef<MotionSelectHandle>(null);
  const { top, bottom } = useScreenPadding();

  return (
    <View style={styles.form}>
      <MotionSelect
        ref={select}
        options={cities}
        value={city}
        onChange={setCity}
        onClear={() => setCity(null)}
        onOpenChange={setIsOpen}
        accessibilityLabel="Destination"
        placeholder="Pick a city"
        colorScheme="light"
        insets={{ top, bottom }}
      />
      <Button
        title="Open from code"
        color={colors.text}
        onPress={() => select.current?.open()}
      />
      <Text style={styles.status}>
        The list is {isOpen ? 'open' : 'closed'}.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.l },
  status: { color: colors.muted, fontSize: 16, textAlign: 'center' },
});
