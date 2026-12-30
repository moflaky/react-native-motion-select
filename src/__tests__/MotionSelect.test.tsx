import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Appearance,
  Dimensions,
  I18nManager,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  type HostInstance,
} from 'react-native';

import {
  MotionMultiSelect,
  MotionSelect,
  type MotionMultiSelectProps,
  type MotionSelectHandle,
  type MotionSelectProps,
} from '../index';

// React Native's own Modal mock unmounts a hidden modal. The real one stays in
// the tree on iOS, where it calls onDismiss.
jest.mock('react-native/Libraries/Modal/Modal', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  return {
    __esModule: true,
    default: (props: { visible: boolean; children: ReactNode }) =>
      createElement(
        'Modal',
        { ...props, testID: 'modal' },
        props.visible ? props.children : undefined
      ),
  };
});

// Every View in the test renderer shares this mock.
const native = jest.requireActual<{
  default: { measureInWindow: jest.Mock; focus: jest.Mock };
}>('@react-native/jest-preset/jest/MockNativeMethods').default;

type Measured = (x: number, y: number, width: number, height: number) => void;

function measureViews(deliver: (measure: () => void) => void = (run) => run()) {
  native.measureInWindow.mockImplementation(function (
    this: { props: { accessibilityRole?: string } },
    callback: Measured
  ) {
    const isTrigger = this.props.accessibilityRole === 'combobox';
    deliver(() =>
      isTrigger ? callback(20, 100, 200, 48) : callback(0, 0, 400, 800)
    );
  });
}

const options = [
  { label: 'Small', value: 's' },
  { label: 'Medium', value: 'm' },
  { label: 'Large', value: 'l', disabled: true },
];

type Props = Partial<MotionSelectProps<string>>;

function Select({ value: initial = null, onChange, ...props }: Props) {
  const [value, setValue] = useState(initial);
  return (
    <MotionSelect
      options={options}
      accessibilityLabel="Size"
      {...props}
      value={value}
      onChange={(next) => {
        onChange?.(next);
        setValue(next);
      }}
    />
  );
}

const trigger = () => screen.getByRole('combobox', { name: 'Size' });
const modal = () => screen.getByTestId('modal');
const backdrop = () => screen.getByTestId('motion-select-backdrop');
const option = (name: string) => screen.getByRole('menuitem', { name });
const items = () => screen.queryAllByRole('menuitem');

const finishAnimations = () => act(() => jest.runAllTimers());

async function open() {
  await fireEvent.press(trigger());
  await fireEvent(modal(), 'show');
  await finishAnimations();
}

// Lets the list animate away, then does what iOS does once the modal is gone.
async function finishClosing() {
  await finishAnimations();
  if (Platform.OS === 'ios') await fireEvent(modal(), 'dismiss');
}

beforeEach(() => {
  jest.useFakeTimers();
  measureViews();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('shows the placeholder, or the selected label', async () => {
  const { rerender } = await render(<Select />);
  expect(screen.getByText('Select…')).toBeOnTheScreen();

  await rerender(<Select placeholder="Pick a size" />);
  expect(screen.getByText('Pick a size')).toBeOnTheScreen();

  await render(<Select value="m" />);
  expect(screen.getByText('Medium')).toBeOnTheScreen();
  expect(trigger()).toHaveAccessibilityValue({ text: 'Medium' });
});

it('shows the options when opened, with their states', async () => {
  await render(<Select value="m" />);
  expect(items()).toHaveLength(0);
  expect(trigger()).toBeCollapsed();

  await open();

  expect(items()).toHaveLength(3);
  expect(trigger()).toBeExpanded();
  expect(option('Medium')).toBeSelected();
  expect(option('Small')).not.toBeSelected();
  expect(option('Large')).toBeDisabled();
});

describe.each(['ios', 'android'] as const)('selecting on %s', (os) => {
  beforeEach(() => jest.replaceProperty(Platform, 'OS', os));

  it('calls onChange once, after the modal is gone', async () => {
    const onChange = jest.fn(() => expect(modal().props.visible).toBe(false));
    await render(<Select onChange={onChange} />);
    await open();

    await fireEvent.press(option('Small'));
    expect(onChange).not.toHaveBeenCalled();
    await finishAnimations();
    if (os === 'ios') {
      expect(onChange).not.toHaveBeenCalled();
      await fireEvent(modal(), 'dismiss');
    }

    expect(onChange.mock.calls).toEqual([['s']]);
    expect(items()).toHaveLength(0);
    expect(screen.getByText('Small')).toBeOnTheScreen();
  });

  it('calls onChange once when an option is double tapped', async () => {
    const onChange = jest.fn();
    await render(<Select onChange={onChange} />);
    await open();

    await fireEvent.press(option('Small'));
    await fireEvent.press(option('Small'));
    await fireEvent.press(option('Medium'));
    await finishClosing();

    expect(onChange.mock.calls).toEqual([['s']]);
  });
});

it('closes without onChange when the selected option is tapped', async () => {
  const onChange = jest.fn();
  await render(<Select value="m" onChange={onChange} />);
  await open();

  await fireEvent.press(option('Medium'));
  await finishClosing();

  expect(items()).toHaveLength(0);
  expect(onChange).not.toHaveBeenCalled();
});

it('stays open when a disabled option is tapped', async () => {
  const onChange = jest.fn();
  await render(<Select onChange={onChange} />);
  await open();

  await fireEvent.press(option('Large'));
  await finishAnimations();

  expect(items()).toHaveLength(3);
  expect(onChange).not.toHaveBeenCalled();
});

it('does not open when disabled', async () => {
  await render(<Select disabled />);
  expect(trigger()).toBeDisabled();

  await fireEvent.press(trigger());

  expect(modal().props.visible).toBe(false);
});

it.each([
  ['the backdrop is tapped', () => fireEvent.press(backdrop())],
  ['Android back is pressed', () => fireEvent(modal(), 'requestClose')],
])('closes without onChange when %s', async (_, dismiss) => {
  const onChange = jest.fn();
  await render(<Select onChange={onChange} />);
  await open();

  await dismiss();
  await finishClosing();

  expect(items()).toHaveLength(0);
  expect(trigger()).toBeCollapsed();
  expect(onChange).not.toHaveBeenCalled();
});

it('stays closed when closed before measuring completes', async () => {
  const pending: (() => void)[] = [];
  measureViews((measure) => pending.push(measure));
  await render(<Select />);
  await fireEvent.press(trigger());
  await fireEvent(modal(), 'show');
  expect(items()).toHaveLength(0);

  await fireEvent(modal(), 'requestClose');
  await finishClosing();
  await act(() => {
    while (pending.length) pending.shift()?.();
  });
  await finishAnimations();

  expect(modal().props.visible).toBe(false);
  expect(items()).toHaveLength(0);
});

it('waits for the keyboard to hide before opening', async () => {
  let hideKeyboard = () => {};
  const remove = jest.fn();
  jest
    .spyOn(TextInput.State, 'currentlyFocusedInput')
    .mockReturnValue({} as HostInstance);
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
  const dismiss = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  const listen = jest
    .spyOn(Keyboard, 'addListener')
    .mockImplementation((_, listener) => {
      const at = { screenX: 0, screenY: 0, width: 0, height: 0 };
      hideKeyboard = () =>
        listener({
          duration: 0,
          easing: 'keyboard',
          endCoordinates: at,
          startCoordinates: at,
          isEventFromThisApp: true,
        });
      return { remove };
    });
  await render(<Select />);

  await fireEvent.press(trigger());
  await fireEvent.press(trigger());

  expect(dismiss).toHaveBeenCalled();
  expect(listen).toHaveBeenCalledTimes(1);
  expect(modal().props.visible).toBe(false);

  await act(() => hideKeyboard());

  expect(remove).toHaveBeenCalled();
  expect(modal().props.visible).toBe(true);
});

it('opens at once when the keyboard belongs to a field outside React Native', async () => {
  // Keyboard.dismiss does nothing there, so waiting would last forever.
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
  await render(<Select />);

  await fireEvent.press(trigger());

  expect(modal().props.visible).toBe(true);
});

it('closes at once when the screen rotates, and can reopen', async () => {
  const window = Dimensions.get('window');
  await render(<Select />);
  await open();

  await act(() =>
    Dimensions.set({
      window: { ...window, width: window.height, height: window.width },
    })
  );

  expect(modal().props.visible).toBe(false);
  await open();
  expect(items()).toHaveLength(3);
  await act(() => Dimensions.set({ window }));
});

it('opens again after closing', async () => {
  const onChange = jest.fn();
  await render(<Select onChange={onChange} />);
  await open();
  await fireEvent.press(option('Small'));
  await finishClosing();

  await open();
  expect(option('Small')).toBeSelected();
  await fireEvent.press(option('Medium'));
  await finishClosing();

  expect(onChange.mock.calls).toEqual([['s'], ['m']]);
});

it('moves focus on the web, where sendAccessibilityEvent does not exist', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  const { sendAccessibilityEvent } = AccessibilityInfo;
  jest.mocked(sendAccessibilityEvent).mockClear();
  native.focus.mockClear();
  await render(<Select />);

  await open();
  expect(native.focus).toHaveBeenCalledTimes(1);

  await fireEvent.press(screen.getByRole('option', { name: 'Small' }));
  await finishClosing();
  expect(native.focus).toHaveBeenCalledTimes(2);
  expect(sendAccessibilityEvent).not.toHaveBeenCalled();
  expect(screen.getByText('Small')).toBeOnTheScreen();
});

it('opens a long list at the selection, with the rows above it drawn', async () => {
  const numbers = Array.from({ length: 200 }, (_, index) => ({
    label: `Number ${index + 1}`,
    value: String(index + 1),
  }));
  await render(<Select options={numbers} value="200" />);

  await fireEvent.press(trigger());
  await fireEvent(modal(), 'show');

  // Jest's phone has double-size text, so three rows and a bit fit in the list.
  expect(option('Number 197')).toBeOnTheScreen();
  expect(option('Number 200')).toBeSelected();
  expect(items().length).toBeLessThan(30);
});

// The styles of everything around an option, from the inside out.
function stylesAround(name: string) {
  const styles = [];
  for (let node = option(name).parent; node; node = node.parent) {
    styles.push(StyleSheet.flatten(node.props.style) ?? {});
  }
  return styles;
}

it('stays under its trigger in a right-to-left layout', async () => {
  // React Native swaps left and right there, so this is 20 from the left.
  jest.replaceProperty(I18nManager, 'isRTL', true);
  await render(<Select />);
  await open();

  const list = stylesAround('Small').find((style) => style.top === 154);
  expect(list).toMatchObject({ right: 20, width: 200 });
  expect(list).not.toHaveProperty('left');
});

it('rounds the rows to match menuStyle', async () => {
  await render(<Select menuStyle={{ borderRadius: 20 }} />);
  await open();

  const radii = stylesAround('Small').map((style) => style.borderRadius);
  expect(radii.filter((radius) => radius !== undefined)).toEqual([20, 20]);
});

// The names of the animated style properties around an option.
function animatedProperties() {
  const names = new Set<string>();
  for (let node = option('Small').parent; node; node = node.parent) {
    const style = [node.props.style].flat(Infinity);
    for (const entry of style) {
      if (entry?.transform) names.add('transform');
      if (entry?.opacity !== undefined) names.add('opacity');
    }
  }
  return [...names];
}

it('pops by default, and only fades with reduced motion', async () => {
  await render(<Select />);
  await open();
  expect(animatedProperties().sort()).toEqual(['opacity', 'transform']);

  jest
    .mocked(AccessibilityInfo.isReduceMotionEnabled)
    .mockResolvedValueOnce(true);
  await screen.unmount();
  await render(<Select />);
  await open();
  expect(animatedProperties()).toEqual(['opacity']);
});

const labelColor = (label: string) =>
  StyleSheet.flatten(screen.getByText(label).props.style).color;

it('follows the color scheme of the phone, unless given one', async () => {
  const phone = jest.spyOn(Appearance, 'getColorScheme');
  phone.mockReturnValue('light');
  const { rerender } = await render(<Select value="m" />);
  const onLight = labelColor('Medium');

  phone.mockReturnValue('dark');
  await rerender(<Select value="m" />);
  expect(labelColor('Medium')).not.toBe(onLight);

  await rerender(<Select value="m" colorScheme="light" />);
  expect(labelColor('Medium')).toBe(onLight);
});

it('changes only the theme values it is given', async () => {
  const { rerender } = await render(<Select value="m" />);
  const before = StyleSheet.flatten(screen.getByText('Medium').props.style);

  await rerender(<Select value="m" theme={{ text: 'navy' }} />);
  expect(screen.getByText('Medium')).toHaveStyle({
    ...before,
    color: 'navy',
  });
});

it('shows and reads out descriptions, and shows icons', async () => {
  await render(
    <Select
      options={[
        {
          label: 'Lisbon',
          value: 'lis',
          description: 'Portugal',
          icon: <Text>LIS</Text>,
        },
      ]}
    />
  );
  await open();

  expect(option('Lisbon, Portugal')).toBeOnTheScreen();
  expect(screen.getByText('Portugal')).toBeOnTheScreen();
  expect(screen.getByText('LIS')).toBeOnTheScreen();
});

describe('clearing', () => {
  const clearButton = () => screen.queryByRole('button', { name: 'Clear' });

  it('offers a button only with something to clear', async () => {
    const onClear = jest.fn();
    const { rerender } = await render(<Select value="m" />);
    expect(clearButton()).toBeNull();

    await rerender(<Select value="m" onClear={onClear} disabled />);
    expect(clearButton()).toBeNull();

    await rerender(<Select value="m" onClear={onClear} />);
    await fireEvent.press(clearButton()!);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(modal().props.visible).toBe(false);

    await render(<Select onClear={onClear} />);
    expect(clearButton()).toBeNull();
  });

  it('is an action of the trigger for screen readers', async () => {
    const onClear = jest.fn();
    await render(<Select value="m" onClear={onClear} clearLabel="Leeren" />);
    expect(trigger().props.accessibilityActions).toEqual([
      { name: 'clear', label: 'Leeren' },
    ]);

    await fireEvent(trigger(), 'accessibilityAction', {
      nativeEvent: { actionName: 'clear' },
    });
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});

describe('searching', () => {
  const cities = [
    { label: 'Lisbon', value: 'lis', description: 'Portugal' },
    { label: 'Montréal', value: 'yul', description: 'Canada' },
    { label: 'Oslo', value: 'osl', description: 'Norway' },
  ];
  const names = () => items().map((item) => item.props.accessibilityLabel);
  const search = (text: string) =>
    fireEvent.changeText(screen.getByLabelText('Search'), text);

  it.each([
    ['part of a label', 'LIS', ['Lisbon, Portugal']],
    ['a label without its accent', 'montreal', ['Montréal, Canada']],
    ['a description', 'nor', ['Oslo, Norway']],
    ['spaces around the text', ' oslo ', ['Oslo, Norway']],
  ])('finds %s', async (_, text, found) => {
    await render(<Select options={cities} searchable />);
    await open();
    expect(items()).toHaveLength(3);

    await search(text);
    expect(names()).toEqual(found);
  });

  it('says when nothing matches', async () => {
    await render(<Select options={cities} searchable emptyText="Nope" />);
    await open();

    await search('zzz');
    expect(items()).toHaveLength(0);
    expect(screen.getByText('Nope')).toBeOnTheScreen();
  });

  it('chooses a result, and starts afresh the next time', async () => {
    const onChange = jest.fn();
    await render(<Select options={cities} searchable onChange={onChange} />);
    await open();
    await search('oslo');
    await fireEvent.press(option('Oslo, Norway'));
    await finishClosing();
    expect(onChange.mock.calls).toEqual([['osl']]);

    await open();
    expect(screen.getByLabelText('Search')).toHaveDisplayValue('');
    expect(option('Montréal, Canada')).toBeOnTheScreen();
  });

  it('uses a custom filter', async () => {
    await render(
      <Select
        options={cities}
        searchable
        filter={(city, query) => city.value === query}
      />
    );
    await open();

    await search('yul');
    expect(names()).toEqual(['Montréal, Canada']);
  });

  it('keeps its size while results come and go', async () => {
    await render(<Select options={cities} searchable />);
    await open();
    const size = () =>
      stylesAround('Oslo, Norway').find((style) => style.top === 154)?.height;
    const before = size();

    await search('oslo');
    expect(size()).toBe(before);
  });
});

describe('loading and searching a server', () => {
  const spinners = () => screen.queryAllByTestId('motion-select-spinner');
  const search = (text: string) =>
    fireEvent.changeText(screen.getByLabelText('Search'), text);

  it('passes on the text, and leaves the options alone', async () => {
    const onSearch = jest.fn();
    await render(<Select onSearch={onSearch} />);
    await open();

    await search('zzz');
    expect(onSearch.mock.calls).toEqual([['zzz']]);
    expect(items()).toHaveLength(3);
  });

  it('starts the search over when the list closes', async () => {
    const onSearch = jest.fn();
    await render(<Select onSearch={onSearch} />);
    await open();
    await fireEvent.press(backdrop());
    await finishClosing();
    expect(onSearch).not.toHaveBeenCalled();

    await open();
    await search('med');
    await fireEvent.press(backdrop());
    await finishClosing();
    expect(onSearch.mock.calls).toEqual([['med'], ['']]);
  });

  it('keeps showing a choice that is no longer among the results', async () => {
    function Results() {
      const [text, setText] = useState('');
      const results = text ? options.slice(1) : options.slice(0, 1);
      return <Select options={results} onSearch={setText} />;
    }
    await render(<Results />);
    await open();
    await search('med');
    await fireEvent.press(option('Medium'));
    await finishClosing();
    expect(trigger()).toHaveAccessibilityValue({ text: 'Medium' });
  });

  it('forgets a removed option without a server search', async () => {
    const { rerender } = await render(<Select value="m" />);
    await rerender(<Select value="m" options={options.slice(0, 1)} />);
    expect(trigger()).toHaveAccessibilityValue({ text: 'Select…' });
  });

  it('shows a spinner instead of the empty message, at a steady size', async () => {
    const { rerender } = await render(<Select options={[]} loading />);
    await open();
    expect(spinners()).toHaveLength(1);
    expect(screen.queryByText('No results')).toBeNull();

    await rerender(<Select loading={false} />);
    expect(spinners()).toHaveLength(0);
    expect(
      stylesAround('Small').find((style) => style.top === 154)?.height
    ).toBe(320);
  });

  it('keeps the results in view while loading more', async () => {
    await render(<Select onSearch={jest.fn()} loading />);
    await open();
    expect(spinners()).toHaveLength(1);
    expect(items()).toHaveLength(3);
  });
});

describe('selecting several', () => {
  type MultiProps = Partial<MotionMultiSelectProps<string>>;

  function MultiSelect({
    value: initial = [],
    onChange,
    ...props
  }: MultiProps) {
    const [value, setValue] = useState(initial);
    return (
      <MotionMultiSelect
        options={options}
        accessibilityLabel="Size"
        {...props}
        value={value}
        onChange={(next) => {
          onChange?.(next);
          setValue(next);
        }}
        onClear={() => setValue([])}
      />
    );
  }

  const box = (name: string) => screen.getByRole('checkbox', { name });

  it('stays open, and reports every tap', async () => {
    const onChange = jest.fn();
    await render(<MultiSelect value={['m']} onChange={onChange} />);
    await open();
    expect(box('Medium')).toBeChecked();
    expect(box('Small')).not.toBeChecked();

    await fireEvent.press(box('Small'));
    expect(box('Small')).toBeChecked();
    await fireEvent.press(box('Medium'));
    expect(box('Medium')).not.toBeChecked();

    expect(onChange.mock.calls).toEqual([[['m', 's']], [['s']]]);
    expect(trigger()).toBeExpanded();
  });

  it('lists the labels in the order they were picked, until cleared', async () => {
    await render(<MultiSelect value={['m', 's']} />);
    expect(trigger()).toHaveAccessibilityValue({ text: 'Medium, Small' });

    await fireEvent.press(screen.getByLabelText('Clear'));
    expect(trigger()).toHaveAccessibilityValue({ text: 'Select…' });
  });

  it('closes on a tap outside, and ignores taps from then on', async () => {
    const onChange = jest.fn();
    const onOpenChange = jest.fn();
    await render(
      <MultiSelect onChange={onChange} onOpenChange={onOpenChange} />
    );
    await open();
    await fireEvent.press(box('Small'));
    await fireEvent.press(backdrop());
    await fireEvent.press(box('Medium'));
    await finishClosing();

    expect(onChange.mock.calls).toEqual([[['s']]]);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('gives a custom trigger every selected option', async () => {
    await render(
      <MultiSelect
        value={['s', 'm']}
        renderTrigger={({ selected }) => <Text>{selected.length} sizes</Text>}
      />
    );
    expect(screen.getByText('2 sizes')).toBeOnTheScreen();
  });
});

describe('with the keyboard of a browser', () => {
  const row = () => screen.getAllByRole('option')[0]!;
  const press = async (...keys: string[]) => {
    for (const key of keys) {
      await fireEvent(row(), 'keyDown', {
        nativeEvent: { key },
        preventDefault: jest.fn(),
      });
    }
  };
  const chosenWith = async (props: Props, ...keys: string[]) => {
    const onChange = jest.fn();
    await render(<Select {...props} onChange={onChange} />);
    await open();
    await press(...keys, 'Enter');
    await finishClosing();
    return onChange.mock.calls.flat();
  };
  const fruits = ['Apple', 'Banana', 'Blueberry', 'Éclair', 'Sold out'].map(
    (label) => ({ label, value: label, disabled: label === 'Sold out' })
  );

  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'web');
    Object.assign(globalThis, { matchMedia: () => ({ matches: true }) });
  });

  it.each([
    ['the first row', ['ArrowDown'], ['Apple']],
    ['a later row', ['ArrowDown', 'ArrowDown', 'ArrowDown'], ['Blueberry']],
    ['the row before', ['End', 'ArrowUp'], ['Blueberry']],
    ['the last row that can be chosen', ['End', 'ArrowDown'], ['Éclair']],
    ['the first row again', ['End', 'Home'], ['Apple']],
    ['a typed letter, whatever its accent', ['e'], ['Éclair']],
    ['several typed letters', ['b', 'l'], ['Blueberry']],
    ['the next row with a repeated letter', ['b', 'b'], ['Blueberry']],
    ['nothing before any other key', [], []],
  ])('chooses %s', async (_, keys, chosen) => {
    expect(await chosenWith({ options: fruits }, ...keys)).toEqual(chosen);
  });

  it('starts from the selected row', async () => {
    const props = { options: fruits, value: 'Banana' };
    expect(await chosenWith(props, 'ArrowDown')).toEqual(['Blueberry']);
  });

  const search = async (text: string, key: string) => {
    const field = screen.getByPlaceholderText('Search');
    await fireEvent.changeText(field, text);
    await fireEvent(field, 'keyPress', {
      nativeEvent: { key },
      preventDefault: jest.fn(),
    });
    await finishClosing();
  };

  it('chooses the first result of a search', async () => {
    const onChange = jest.fn();
    await render(<Select options={fruits} searchable onChange={onChange} />);
    await open();
    await search('blue', 'Enter');
    expect(onChange).toHaveBeenCalledWith('Blueberry');
  });

  it('does not choose an old result while loading', async () => {
    const onChange = jest.fn();
    const props = { options: fruits, onSearch: jest.fn(), onChange };
    await render(<Select {...props} loading />);
    await open();
    await search('blue', 'Enter');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('closes with Tab', async () => {
    await render(<Select />);
    await open();
    await press('Tab');
    await finishClosing();
    expect(trigger()).toBeCollapsed();
  });

  it.each([' ', 'ArrowDown', 'ArrowUp'])('opens with "%s"', async (key) => {
    await render(<Select />);
    const target = trigger();
    await fireEvent(target, 'keyDown', {
      nativeEvent: { key },
      target,
      currentTarget: target,
      preventDefault: jest.fn(),
    });
    expect(trigger()).toBeExpanded();
  });
});

describe('from code', () => {
  it('opens and closes, but does not open when disabled', async () => {
    const ref = createRef<MotionSelectHandle>();
    const { rerender } = await render(<Select ref={ref} disabled />);
    await act(() => ref.current?.open());
    expect(modal().props.visible).toBe(false);

    await rerender(<Select ref={ref} />);
    // Closing a closed list must not get in the way of opening it.
    await act(() => ref.current?.close());
    await act(() => ref.current?.open());
    await fireEvent(modal(), 'show');
    await finishAnimations();
    expect(items()).toHaveLength(3);

    await act(() => ref.current?.close());
    await finishClosing();
    expect(modal().props.visible).toBe(false);
  });

  it('reports opening, then choosing, then closing', async () => {
    const calls: unknown[] = [];
    await render(
      <Select
        onOpenChange={(isOpen) => calls.push(isOpen)}
        onChange={(value) => calls.push(value)}
      />
    );
    await open();
    expect(calls).toEqual([true]);

    await fireEvent.press(option('Small'));
    await finishClosing();
    expect(calls).toEqual([true, 's', false]);
  });

  it('reports a list closed by rotation', async () => {
    const window = Dimensions.get('window');
    const onOpenChange = jest.fn();
    await render(<Select onOpenChange={onOpenChange} />);
    await open();

    await act(() =>
      Dimensions.set({
        window: { ...window, width: window.height, height: window.width },
      })
    );
    await finishClosing();

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    await act(() => Dimensions.set({ window }));
  });
});

it('renders a custom trigger and custom options', async () => {
  const onChange = jest.fn();
  await render(
    <Select
      onChange={onChange}
      renderTrigger={({ selected, isOpen }) => (
        <Text>
          {selected?.label ?? 'none'} {isOpen ? 'open' : 'shut'}
        </Text>
      )}
      renderOption={({ option: item, isSelected }) => (
        <Text>
          {isSelected ? '* ' : ''}
          {item.value}
        </Text>
      )}
    />
  );
  expect(screen.getByText('none shut')).toBeOnTheScreen();

  await open();
  expect(screen.getByText('none open')).toBeOnTheScreen();
  await fireEvent.press(screen.getByText('m'));
  await finishClosing();

  expect(screen.getByText('Medium shut')).toBeOnTheScreen();
  await open();
  expect(screen.getByText('* m')).toBeOnTheScreen();
});
