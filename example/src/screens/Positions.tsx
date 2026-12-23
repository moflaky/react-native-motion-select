import { StyleSheet, View } from 'react-native';

import { sizes } from '../options';
import { Select } from '../Select';

export function Positions() {
  return (
    <View style={styles.spread}>
      <Select label="Top" options={sizes} />
      <Select label="Middle" options={sizes} />
      <Select label="Bottom" options={sizes} />
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { flexGrow: 1, justifyContent: 'space-between' },
});
