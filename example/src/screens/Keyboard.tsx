import {
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { sizes } from '../options';
import { Select } from '../Select';
import { colors, space } from '../theme';

export function Keyboard() {
  const { width, height } = useWindowDimensions();

  // Side by side in landscape, or the keyboard would cover the select.
  return (
    <View style={[styles.form, width > height && styles.landscape]}>
      <View style={[styles.field, width > height && styles.column]}>
        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} accessibilityLabel="Name" />
      </View>
      <View style={width > height && styles.column}>
        <Select label="Size" options={sizes} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.m },
  landscape: { flexDirection: 'row' },
  column: { flex: 1 },
  field: { gap: space.s },
  label: { color: colors.text, fontSize: 16 },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    color: colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
  },
});
