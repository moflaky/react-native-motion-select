import { useEffect, useState, type ComponentType } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { Screen } from './Screen';
import { Animations } from './screens/Animations';
import { CustomRendering } from './screens/CustomRendering';
import { InsideModal } from './screens/InsideModal';
import { Keyboard } from './screens/Keyboard';
import { Look } from './screens/Look';
import { LongList } from './screens/LongList';
import { MultiSelect } from './screens/MultiSelect';
import { OpensModal } from './screens/OpensModal';
import { Positions } from './screens/Positions';
import { RowsAndControl } from './screens/RowsAndControl';
import { Search } from './screens/Search';
import { Scrolling } from './screens/Scrolling';
import { ServerSearch } from './screens/ServerSearch';
import { colors, space, useScreenPadding } from './theme';

type Scenario = {
  title: string;
  check: string;
  scrolls?: boolean;
  Content: ComponentType;
};

const scenarios: Scenario[] = [
  {
    title: 'Look',
    check: 'The first one follows the phone: switch dark mode on and off.',
    Content: Look,
  },
  {
    title: 'Rows and control',
    check: 'Two-line rows, a clear button, and opening from code.',
    Content: RowsAndControl,
  },
  {
    title: 'Search',
    check: 'Tap each search field: the list stays clear of the keyboard.',
    // A ScrollView would swallow the first tap while the keyboard is up.
    scrolls: false,
    Content: Search,
  },
  {
    title: 'Server search',
    check: 'A spinner shows while results load, and the size never jumps.',
    // A ScrollView would swallow the first tap while the keyboard is up.
    scrolls: false,
    Content: ServerSearch,
  },
  {
    title: 'Multi-select',
    check: 'Pick several: the list stays open and never jumps.',
    // A ScrollView would swallow the first tap while the keyboard is up.
    scrolls: false,
    Content: MultiSelect,
  },
  {
    title: 'Positions',
    check: 'Each list lines up; the bottom one opens upward.',
    Content: Positions,
  },
  {
    title: 'Animations',
    check: 'Smooth both ways; fast taps never leave one stuck.',
    Content: Animations,
  },
  {
    title: 'Scroll view',
    check: 'Scroll, then open: the list is still lined up.',
    scrolls: false,
    Content: Scrolling,
  },
  {
    title: 'Inside a modal',
    check: 'The list opens above the modal, lined up.',
    Content: InsideModal,
  },
  {
    title: 'Keyboard',
    check: 'Focus the field, tap the select: keyboard hides, then list opens.',
    // A ScrollView would swallow the first tap while the keyboard is up.
    scrolls: false,
    Content: Keyboard,
  },
  {
    title: 'Long list',
    check: 'Opens at number 150 and scrolls smoothly.',
    Content: LongList,
  },
  {
    title: 'Opens a modal',
    check: 'Choose a size: a modal opens with it.',
    Content: OpensModal,
  },
  {
    title: 'Custom rendering',
    check: 'The arrow turns, the selection is marked, one is disabled.',
    Content: CustomRendering,
  },
];

export default function App() {
  const [scenario, setScenario] = useState<Scenario | null>(null);

  useEffect(() => {
    if (!scenario || Platform.OS === 'web') return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setScenario(null);
        return true;
      }
    );
    return () => subscription.remove();
  }, [scenario]);

  return (
    <View style={styles.app}>
      {scenario ? (
        <Screen
          title={scenario.title}
          check={scenario.check}
          scrolls={scenario.scrolls ?? true}
          onBack={() => setScenario(null)}
        >
          <scenario.Content />
        </Screen>
      ) : (
        <Home onChoose={setScenario} />
      )}
      <StatusBar style="dark" />
    </View>
  );
}

function Home({ onChoose }: { onChoose: (scenario: Scenario) => void }) {
  const { top, bottom, horizontal } = useScreenPadding();

  return (
    <ScrollView
      contentContainerStyle={[
        styles.home,
        {
          paddingTop: top,
          paddingBottom: bottom,
          paddingHorizontal: horizontal,
        },
      ]}
    >
      <View>
        {scenarios.map((scenario) => (
          <Pressable
            key={scenario.title}
            style={styles.row}
            onPress={() => onChoose(scenario)}
            accessibilityRole="button"
            accessibilityLabel={scenario.title}
          >
            <Text style={styles.rowText}>{scenario.title}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.note}>
        On any screen, also try rotation, large text, reduced motion and a
        screen reader.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: 'white' },
  home: { flexGrow: 1, justifyContent: 'space-between', gap: space.l },
  row: {
    minHeight: 48,
    justifyContent: 'center',
    paddingVertical: space.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { color: colors.text, fontSize: 18 },
  note: { color: colors.muted, fontSize: 14 },
});
