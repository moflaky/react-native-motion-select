import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import type { Theme } from './types';

type EmptyListProps = { loading: boolean; text: string; theme: Theme };

/** What the list shows while it has no rows. */
export function EmptyList({
  loading,
  text,
  theme: { mutedText, fontFamily },
}: EmptyListProps) {
  return (
    // Not on the text, which ignores aria-live on Android.
    <View style={styles.space} aria-live="polite">
      {loading ? (
        <ActivityIndicator color={mutedText} testID="motion-select-spinner" />
      ) : (
        <Text style={[styles.text, { color: mutedText, fontFamily }]}>
          {text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  space: { padding: 19 },
  text: { fontSize: 16, textAlign: 'center' },
});
