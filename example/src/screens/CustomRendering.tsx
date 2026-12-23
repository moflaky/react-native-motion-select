import { Animated, StyleSheet, Text, View } from 'react-native';
import type {
  RenderOptionProps,
  RenderTriggerProps,
} from 'react-native-motion-select';

import { sizes } from '../options';
import { Select } from '../Select';
import { colors, space } from '../theme';

export function CustomRendering() {
  return (
    <>
      <Select
        label="Custom"
        options={sizes}
        renderTrigger={renderTrigger}
        renderOption={renderOption}
        menuStyle={styles.menu}
      />
      <Select label="Disabled" options={sizes} disabled />
    </>
  );
}

function renderTrigger({ selected, progress }: RenderTriggerProps<string>) {
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={styles.trigger}>
      <Text style={styles.triggerText}>{selected?.label ?? 'Pick a size'}</Text>
      <Animated.View style={{ transform: [{ rotate }] }}>
        <View style={styles.arrow} />
      </Animated.View>
    </View>
  );
}

function renderOption({ option, isSelected }: RenderOptionProps<string>) {
  return (
    <View style={styles.option}>
      <Text numberOfLines={1} style={styles.optionText}>
        {option.label}
      </Text>
      {isSelected && <View style={styles.mark} />}
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s,
    minHeight: 48,
    paddingHorizontal: space.m,
    backgroundColor: colors.text,
    borderRadius: 6,
  },
  triggerText: { flexShrink: 1, color: 'white', fontSize: 16 },
  // A triangle made of borders, pointing down.
  arrow: {
    borderTopWidth: 7,
    borderTopColor: 'white',
    borderLeftWidth: 6,
    borderLeftColor: 'transparent',
    borderRightWidth: 6,
    borderRightColor: 'transparent',
  },
  menu: { borderWidth: 2, borderColor: colors.text },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.s,
  },
  optionText: { flexShrink: 1, color: colors.text, fontSize: 16 },
  mark: { width: 10, height: 10, backgroundColor: colors.text },
});
