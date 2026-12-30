# react-native-motion-select

An accessible, animated select for iOS, Android and web. It has search, multi-select and dark mode, and zero runtime dependencies.

![A tour of the select: its four animations, search, picking several options, and four color themes](media/demo.webp)

## Why it exists

I needed an animated dropdown for a client who wanted a specific look for their native app. I spent hours researching options and tried about five libraries. They all had the same issues: no animation support and limited customization. I even opened [a pull request](https://github.com/hoaphantn7604/react-native-element-dropdown/pull/319) on an open source dropdown library to try to solve it, and it got neglected.

So I built this. It's a revenge npm package, so no one else has to deal with what I had to.

## Install

```sh
npm install react-native-motion-select
```

Works in Expo and bare apps. There is nothing native to link, and no provider, UI kit or Reanimated to add.

## Usage

```tsx
import { useState } from 'react';
import { View } from 'react-native';
import { MotionSelect, type Option } from 'react-native-motion-select';

const sizes: Option<string>[] = [
  { label: 'Small', value: 's' },
  { label: 'Medium', value: 'm' },
  { label: 'Large', value: 'l' },
  { label: 'Extra large (sold out)', value: 'xl', disabled: true },
];

export default function SizePicker() {
  const [size, setSize] = useState<string | null>(null);

  return (
    <View style={{ padding: 24, paddingTop: 80 }}>
      <MotionSelect
        options={sizes}
        value={size}
        onChange={setSize}
        accessibilityLabel="Size"
        placeholder="Pick a size"
      />
    </View>
  );
}
```

## Search

Add `searchable` to show a search field. It looks in labels and descriptions, and ignores case and accents. Pass `filter` to decide yourself what matches.

```tsx
<MotionSelect searchable {...props} />
```

### Searching on a server

Pass `onSearch` instead, and put what you find in `options`. This example waits until typing pauses, and ignores an answer that arrives too late:

```tsx
import { useEffect, useState } from 'react';
import { MotionSelect, type Option } from 'react-native-motion-select';

type Props = {
  value: string | null;
  onChange: (value: string) => void;
  /** Your own request. */
  fetchCities: (query: string) => Promise<Option<string>[]>;
};

export function CitySelect({ value, onChange, fetchCities }: Props) {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState<Option<string>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const found = await fetchCities(query);
      if (!isCurrent) return;
      setCities(found);
      setLoading(false);
    }, 300);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query, fetchCities]);

  return (
    <MotionSelect
      options={cities}
      value={value}
      onChange={onChange}
      onSearch={(text) => {
        setQuery(text);
        setLoading(true);
      }}
      loading={loading}
      accessibilityLabel="City"
    />
  );
}
```

- The select remembers the options it has been given, so its label stays when a search no longer finds it. If something is selected from the start, include that option in the first `options`.
- `onSearch` is called with `''` when the list closes, so that the next opening starts afresh.
- If a request fails, turn `loading` off and explain it in `emptyText`.
- `fetchCities` must be the same function on each render, or the search never settles. Define it outside your component, or use `useCallback`.

## Multi-select

`MotionMultiSelect` takes a list of values. It stays open while you pick, and calls `onChange` on every tap.

```tsx
import { useState } from 'react';
import { MotionMultiSelect } from 'react-native-motion-select';

const toppings = ['Cheese', 'Mushrooms', 'Olives'].map((label) => ({
  label,
  value: label,
}));

export function ToppingsSelect() {
  const [chosen, setChosen] = useState<string[]>([]);

  return (
    <MotionMultiSelect
      options={toppings}
      value={chosen}
      onChange={setChosen}
      onClear={() => setChosen([])}
      accessibilityLabel="Toppings"
    />
  );
}
```

## Colors and dark mode

The select follows the phone's light or dark mode. If your app has only one of them, set `colorScheme` to `'light'` or `'dark'`.

In Expo, `userInterfaceStyle` in `app.json` must be `automatic` for an app to follow the phone.

`theme` changes any of the built-in colors, the corners and the font:

```tsx
<MotionSelect
  theme={{ accent: '#7c3aed', radius: 8, fontFamily: 'Inter' }}
  {...props}
/>
```

| Part | What it colors or changes |
| --- | --- |
| `background` | Behind the trigger and the list. |
| `text` | Labels. |
| `mutedText` | The placeholder, descriptions, and icons such as the arrow. |
| `border` | Around the trigger and the list. |
| `highlight` | Behind selected rows, and a row being pressed or under the mouse. |
| `accent` | The check mark, and the keyboard's outline in a browser. Follows `text`. |
| `radius` | The corners. Defaults to `12`. |
| `fontFamily` | The font. Defaults to the system font. |

Your changes apply in both light and dark mode. To use different ones, pick them with `useColorScheme`.

## Props

`T` is the type of your values: a string or a number. Only the first four are required.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Option<T>[]` | required | The choices, in list order. Values must be unique. |
| `value` | `T \| null` | required | The selected value, or `null` for none. |
| `onChange` | `(value: T) => void` | required | Called with the new value once the list has closed. |
| `accessibilityLabel` | `string` | required | What screen readers call this select. |
| `placeholder` | `string` | `'Select…'` | Shown while nothing is selected. |
| `disabled` | `boolean` | `false` | Stops the list from opening. |
| `searchable` | `boolean` | `false` | Shows a search field above the options. |
| `searchPlaceholder` | `string` | `'Search'` | Shown in the empty search field. |
| `filter` | `(option: Option<T>, query: string) => boolean` | built in | Decides which options match. |
| `onSearch` | `(query: string) => void` | none | Shows the search field, and leaves the searching to you. |
| `loading` | `boolean` | `false` | Shows a spinner. |
| `emptyText` | `string` | `'No results'` | Shown when there is nothing to list. |
| `onClear` | `() => void` | none | Shows a clear button while something is selected. Empty your value in it. |
| `clearLabel` | `string` | `'Clear'` | What screen readers call the clear button. |
| `onOpenChange` | `(isOpen: boolean) => void` | none | Called when the list opens, and once it has closed. |
| `ref` | `Ref<MotionSelectHandle>` | none | Gives you `open()` and `close()`. |
| `colorScheme` | `'auto' \| 'light' \| 'dark'` | `'auto'` | Which built-in colors to use. |
| `theme` | `Partial<Theme>` | none | Changes any of the colors, the corners or the font. |
| `animation` | `'pop' \| 'unfold' \| 'slide' \| 'fade'` | `'pop'` | How the list appears. |
| `duration` | `number` | `200` | Animation length in milliseconds. `0` is instant. |
| `easing` | `(value: number) => number` | ease out | Timing curve of the animation. `pop` bounces slightly by default. |
| `optionHeight` | `number` | `48`, or `60` with descriptions | Row height, scaled up with the phone's font size. |
| `maxHeight` | `number` | `320` | The tallest the list can be before it scrolls. |
| `gap` | `number` | `6` | Space between the trigger and the list. |
| `insets` | `Insets` | `{ top: 0, bottom: 0 }` | Screen edges the list must stay clear of. |
| `renderTrigger` | `(props: RenderTriggerProps<T>) => ReactNode` | built in | Replaces the trigger's contents and styling. |
| `renderOption` | `(props: RenderOptionProps<T>) => ReactNode` | built in | Replaces a row's contents. |
| `style` | `StyleProp<ViewStyle>` | none | Style of the trigger. |
| `menuStyle` | `StyleProp<ViewStyle>` | none | Style of the list: background, border, shadow. |
| `testID` | `string` | none | Test ID of the trigger. |

`MotionMultiSelect` has the same props, except for these:

| Prop | Type | Description |
| --- | --- | --- |
| `value` | `T[]` | The selected values, or an empty list for none. |
| `onChange` | `(value: T[]) => void` | Called with all the values on every tap. |
| `renderTrigger` | `(props: RenderMultiTriggerProps<T>) => ReactNode` | Its `selected` is a list of options. |

### Options

| Field | Type | Description |
| --- | --- | --- |
| `label` | `string` | The text of the row. Required. |
| `value` | `T` | What `onChange` gives you. Required. |
| `description` | `string` | A second line under the label. |
| `icon` | `ReactNode` | Drawn before the label. |
| `disabled` | `boolean` | Shows the row, but it can't be chosen. |

## Animations

- `pop`: the list grows out of the trigger with a slight bounce. This is the default.
- `unfold`: the list is revealed outward from the edge of the trigger.
- `slide`: the list fades in while moving a short way from the trigger.
- `fade`: the list fades in where it is.

Closing runs the same animation in reverse. When reduced motion is on, the list always fades.

## Custom trigger and rows

`renderTrigger` gets `selected`, `isOpen`, `disabled` and `progress`. `renderOption` gets `option` and `isSelected`.

`progress` runs from 0 (closed) to 1 (open), and `pop` goes slightly past 1 on the way. It is native driven, so only use it for `transform` and `opacity`.

```tsx
import { Animated, Text, View } from 'react-native';
import { MotionSelect, type Option } from 'react-native-motion-select';

type Props = {
  options: Option<string>[];
  value: string | null;
  onChange: (value: string) => void;
};

export function FruitSelect(props: Props) {
  return (
    <MotionSelect
      {...props}
      accessibilityLabel="Fruit"
      style={{ padding: 12, borderWidth: 1 }}
      renderTrigger={({ selected, progress }) => (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text>{selected?.label ?? 'Pick a fruit'}</Text>
          <Animated.View
            style={{
              transform: [
                {
                  rotate: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            }}
          >
            <Text>▼</Text>
          </Animated.View>
        </View>
      )}
      renderOption={({ option, isSelected }) => (
        <Text style={{ fontWeight: isSelected ? 'bold' : 'normal' }}>
          {option.label}
        </Text>
      )}
    />
  );
}
```

The trigger's contents sit inside the library's own `Pressable`, so don't put another pressable in them. A custom trigger also has to show its own disabled state, and has no clear button. Screen readers read each row's `label`, whatever `renderOption` draws.

## Safe areas

Use `insets` to keep the list out from under the system bars and notch. If you already use [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context), pass its insets straight in. It is optional, and not a dependency of this package.

```tsx
const insets = useSafeAreaInsets();

<MotionSelect insets={insets} {...props} />
```

This is right with Android's edge-to-edge mode on or off, because those insets are zero wherever your app already stops at the system bars.

## Web

An Expo app can use the same code in a browser. There, the select also has:

- Arrow keys, Home, End, Enter, Space, Escape and Tab, and typing to jump to a row.
- A highlight under the mouse.
- A page that stays still while the list is open.

With a mouse, the search field is ready to type in at once. On a touch screen it waits for a tap, so the keyboard doesn't cover the list.

Pages that Expo Router renders ahead of time start out light, and turn dark once they load if the browser is in dark mode. Set `colorScheme` to avoid that change.

Other setups, such as Next.js or Vite with React Native Web, have not been tried.

## Good to know

- With `MotionSelect`, `onChange` fires after the list has fully closed, so you can open your own modal from it. It does not fire when you choose the option that is already selected.
- Rows have a fixed height, so the list's size is known before it opens. That height grows with the phone's text size.
- The list keeps its size while you search, so it never jumps. With `onSearch` or `loading`, it opens at `maxHeight`.
- `unfold` cuts off a shadow in `menuStyle` that reaches further than 48 points.
- Avoid padding in `menuStyle`. Put it in `renderOption`.
- If a web view or native field has the keyboard open, and closing it moves your layout, the list can open away from its trigger. Choosing still works.
- In Expo Go on Android 14, the bottom system bar turns black while the list is open. Standalone builds don't do this.

## Accessibility

Built in:

- The trigger is a combobox with your label, the current value, and its expanded and disabled states.
- Each row is a menu item with its selected and disabled states. With `MotionMultiSelect`, it is a checkbox.
- In a browser, the list is a listbox and its rows are options.
- The clear button is also an action on the trigger.
- The message for an empty list is read out.
- When the list opens, screen reader focus moves to the first selected row, or the first row. After it closes, focus returns to the trigger.
- The iOS escape gesture and the Android back button close the list.
- Reduced motion switches the animation to `fade`.
- Rows grow with large text.

The roles and states are covered by tests, but nobody has tried VoiceOver or TalkBack on a device yet. Reports are welcome.

## How it works

The list lives in a React Native `Modal`, so it sits above everything. The trigger is measured, and a plain function decides whether the list goes above or below it. Only `transform` and `opacity` are animated, on the native driver. The web has no native driver, so JavaScript runs them there. For `unfold`, a clipping window slides out from the trigger while its content slides the opposite way, so the list appears to stand still.

## Supported versions

React Native 0.81 and React 19.1, or newer. It has been tried on:

- Expo SDK 58 (React Native 0.88): an iPhone, Android 14 and 16 emulators, and a desktop browser.
- Expo SDK 54 (React Native 0.81): an Android 14 emulator.

## Not included yet

Section headers, custom animation functions and a bottom sheet. Open an [issue](https://github.com/moflaky/react-native-motion-select/issues) if you need one.

## Contributing

Anyone is free to contribute, in any way. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
