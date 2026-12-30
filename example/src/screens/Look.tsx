import { StyleSheet, useColorScheme, View } from 'react-native';
import type { MotionSelectProps } from 'react-native-motion-select';

import { sizes } from '../options';
import { Select } from '../Select';
import { space } from '../theme';

const brand = {
  accent: '#c2410c',
  background: '#fff7ed',
  border: '#fdba74',
  highlight: '#ffedd5',
  radius: 20,
};

export function Look() {
  const phoneIsDark = useColorScheme() === 'dark';

  return (
    <View style={styles.panels}>
      <Panel label="Follows the phone" dark={phoneIsDark} colorScheme="auto" />
      <Panel label="Always light" dark={false} colorScheme="light" />
      <Panel label="Always dark" dark colorScheme="dark" />
      <Panel
        label="Own colors"
        dark={false}
        colorScheme="light"
        theme={brand}
      />
    </View>
  );
}

type PanelProps = Pick<MotionSelectProps<string>, 'colorScheme' | 'theme'> & {
  label: string;
  dark: boolean;
};

function Panel({ label, dark, ...look }: PanelProps) {
  return (
    <View style={[styles.panel, dark && styles.dark]}>
      <Select
        label={label}
        labelColor={dark ? 'white' : undefined}
        options={sizes}
        initialValue="medium"
        {...look}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panels: { gap: space.m },
  panel: { padding: space.m, borderRadius: 16, backgroundColor: '#fafafa' },
  dark: { backgroundColor: '#0c0c0e' },
});
