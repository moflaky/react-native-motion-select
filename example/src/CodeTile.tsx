import { StyleSheet, Text, View } from 'react-native';

/** Stands in for an icon, which the example does without. */
export function CodeTile({ code }: { code: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.code} maxFontSizeMultiplier={1.2}>
        {code}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 40,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: '#e8e8ed',
  },
  code: { color: '#55555e', fontSize: 12, fontWeight: '600' },
});
