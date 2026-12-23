import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, space, useScreenPadding } from './theme';

type Props = {
  title: string;
  check: string;
  /** False where an outer ScrollView would get in the way of the scenario. */
  scrolls: boolean;
  onBack: () => void;
  children: ReactNode;
};

export function Screen({ title, check, scrolls, onBack, children }: Props) {
  const { top, bottom, horizontal } = useScreenPadding();
  const padding = {
    paddingTop: top,
    paddingBottom: bottom,
    paddingHorizontal: horizontal,
  };
  const content = (
    <>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Pressable
            style={styles.back}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
        </View>
        <Text style={styles.check}>{check}</Text>
      </View>
      {children}
    </>
  );

  // Scrolling is only a fallback, for large text on a short screen.
  return scrolls ? (
    <ScrollView
      contentContainerStyle={[styles.content, padding]}
      alwaysBounceVertical={false}
    >
      {content}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, padding]}>{content}</View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: space.m },
  fill: { flex: 1 },
  header: { gap: space.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  back: { minHeight: 44, justifyContent: 'center' },
  backText: {
    color: colors.muted,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  title: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  check: { color: colors.muted, fontSize: 14 },
});
