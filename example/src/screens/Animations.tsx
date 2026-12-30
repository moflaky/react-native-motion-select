import { StyleSheet, View } from 'react-native';

import { Select } from '../Select';
import { space } from '../theme';

// Short enough for half of a narrow phone.
const cities = ['Oslo', 'Rome', 'Lima', 'Cairo'].map((city) => ({
  label: city,
  value: city,
}));

const animations = [
  { label: 'Pop', animation: 'pop' },
  { label: 'Unfold', animation: 'unfold' },
  { label: 'Slide', animation: 'slide' },
  { label: 'Fade', animation: 'fade' },
] as const;

export function Animations() {
  return (
    <View style={styles.spread}>
      <Row kinds={animations.slice(0, 2)} />
      <Row kinds={animations.slice(2)} />
      <Row kinds={animations.slice(0, 2)} />
    </View>
  );
}

function Row({ kinds }: { kinds: (typeof animations)[number][] }) {
  return (
    <View style={styles.row}>
      {kinds.map(({ label, animation }) => (
        <View key={animation} style={styles.column}>
          <Select label={label} animation={animation} options={cities} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { flexGrow: 1, justifyContent: 'space-between', gap: space.l },
  row: { flexDirection: 'row', gap: space.s },
  column: { flex: 1 },
});
