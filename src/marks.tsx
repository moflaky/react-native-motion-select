import { Platform, StyleSheet, View, type ColorValue } from 'react-native';

type MarkProps = { color: ColorValue };

/** An arrow pointing down. */
export function Chevron({ color }: MarkProps) {
  return <View style={[styles.mark, styles.chevron, { borderColor: color }]} />;
}

export function Check({ color }: MarkProps) {
  return <View style={[styles.mark, styles.check, { borderColor: color }]} />;
}

export function Cross({ color }: MarkProps) {
  return (
    <View style={styles.cross}>
      <View style={[styles.bar, styles.rising, { backgroundColor: color }]} />
      <View style={[styles.bar, styles.falling, { backgroundColor: color }]} />
    </View>
  );
}

export function Magnifier({ color }: MarkProps) {
  return (
    <View style={styles.magnifier}>
      <View style={[styles.glass, { borderColor: color }]} />
      <View style={[styles.handle, { backgroundColor: color }]} />
    </View>
  );
}

// Right-to-left layouts would swap left and right, and point the shapes sideways.
// The web never swaps them, and warns about this style.
const UNMIRRORED = Platform.select({
  web: {},
  default: { direction: 'ltr' as const },
});

const styles = StyleSheet.create({
  // Two borders of a box, turned to make a shape.
  mark: {
    ...UNMIRRORED,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
  chevron: { width: 8, height: 8 },
  cross: { width: 14, height: 14, justifyContent: 'center' },
  bar: { position: 'absolute', width: 14, height: 2, borderRadius: 1 },
  rising: { transform: [{ rotate: '-45deg' }] },
  falling: { transform: [{ rotate: '45deg' }] },
  magnifier: { ...UNMIRRORED, width: 16, height: 16 },
  glass: { width: 12, height: 12, borderWidth: 2, borderRadius: 6 },
  handle: {
    position: 'absolute',
    left: 9,
    top: 11,
    width: 7,
    height: 2,
    borderRadius: 1,
    transform: [{ rotate: '45deg' }],
  },
  // Turning it leaves the shape low, so the margin lifts it back.
  check: { width: 7, height: 13, marginHorizontal: 4, marginBottom: 4 },
});
