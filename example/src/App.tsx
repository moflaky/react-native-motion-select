import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  MotionSelect,
  type MotionSelectProps,
} from 'react-native-motion-select';
import { StatusBar } from 'expo-status-bar';

const sizes = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
  { label: 'Extra large (sold out)', value: 'xl', disabled: true },
];

// Long enough to scroll.
const numbers = Array.from({ length: 200 }, (_, index) => ({
  label: `Number ${index + 1}`,
  value: String(index + 1),
}));

const insets = { top: 40, bottom: 40 };

export default function App() {
  return (
    <View style={styles.screen}>
      <Demo title="Unfold" animation="unfold" options={sizes} />
      <Demo title="Slide" animation="slide" options={numbers} />
      <Demo title="Fade" animation="fade" options={sizes} />
      <View style={styles.spacer} />
      <Demo title="Near the bottom" options={numbers} />
      <StatusBar style="dark" />
    </View>
  );
}

type DemoProps = Pick<MotionSelectProps<string>, 'animation' | 'options'> & {
  title: string;
};

function Demo({ title, ...props }: DemoProps) {
  const [value, setValue] = useState<string | null>(null);

  return (
    <View>
      <Text style={styles.title}>{title}</Text>
      <MotionSelect
        {...props}
        value={value}
        onChange={setValue}
        accessibilityLabel={title}
        insets={insets}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    gap: 24,
    paddingTop: 80,
    paddingBottom: 60,
    paddingHorizontal: 24,
    backgroundColor: 'white',
  },
  spacer: { flex: 1 },
  title: { marginBottom: 8, color: '#111' },
});
