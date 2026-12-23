import { ScrollView, StyleSheet, Text } from 'react-native';

import { sizes } from '../options';
import { Select } from '../Select';
import { colors, space } from '../theme';

const filler = Array.from({ length: 24 }, (_, index) => `Line ${index + 1}`);

export function Scrolling() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      {filler.slice(0, 8).map((line) => (
        <Text key={line} style={styles.line}>
          {line}
        </Text>
      ))}
      <Select label="Size" options={sizes} />
      {filler.slice(8).map((line) => (
        <Text key={line} style={styles.line}>
          {line}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.m },
  line: { color: colors.muted, fontSize: 16 },
});
