import { StyleSheet, View } from 'react-native';

import { countries } from '../options';
import { Select } from '../Select';

export function Search() {
  return (
    <View style={styles.spread}>
      <Select label="High" options={countries} searchable />
      <Select label="Middle" options={countries} searchable />
      <Select label="Low" options={countries} searchable />
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { flexGrow: 1, justifyContent: 'space-between' },
});
