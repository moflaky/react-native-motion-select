import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  MotionSelect,
  type MotionSelectProps,
} from 'react-native-motion-select';

import { colors, space, useScreenPadding } from './theme';

type Props = Omit<
  MotionSelectProps<string>,
  'value' | 'onChange' | 'accessibilityLabel' | 'insets'
> & {
  label: string;
  /** For a label on a dark background. */
  labelColor?: string;
  initialValue?: string;
};

export function Select({ label, labelColor, initialValue, ...props }: Props) {
  const [value, setValue] = useState(initialValue ?? null);
  const { top, bottom } = useScreenPadding();

  return (
    <View style={styles.field}>
      <Text style={[styles.label, labelColor && { color: labelColor }]}>
        {label}
      </Text>
      <MotionSelect
        // The example is a light app, so it opts out of the phone's dark mode.
        colorScheme="light"
        {...props}
        value={value}
        onChange={setValue}
        accessibilityLabel={label}
        insets={{ top, bottom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.s },
  label: { color: colors.text, fontSize: 16 },
});
