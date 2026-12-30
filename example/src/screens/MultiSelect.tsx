import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  MotionMultiSelect,
  type MotionMultiSelectProps,
} from 'react-native-motion-select';

import { cities, countries, sizes } from '../options';
import { colors, space, useScreenPadding } from '../theme';

export function MultiSelect() {
  return (
    <>
      <Field label="Sizes" options={sizes} initialValue={['small', 'medium']} />
      <Field label="Cities, with icons" options={cities} />
      <Field label="Countries, with search" options={countries} searchable />
    </>
  );
}

type FieldProps = Pick<
  MotionMultiSelectProps<string>,
  'options' | 'searchable'
> & {
  label: string;
  initialValue?: string[];
};

function Field({ label, initialValue = [], ...props }: FieldProps) {
  const [value, setValue] = useState(initialValue);
  const { top, bottom } = useScreenPadding();

  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label} ({value.length})
      </Text>
      <MotionMultiSelect
        {...props}
        value={value}
        onChange={setValue}
        onClear={() => setValue([])}
        accessibilityLabel={label}
        colorScheme="light"
        insets={{ top, bottom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.s },
  label: { color: colors.text, fontSize: 16 },
});
