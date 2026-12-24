# react-native-motion-select

An accessible React Native select whose list animates open and closed, with zero runtime dependencies.

![Three selects opening and closing side by side: one unfolds, one slides and one fades](media/demo.gif)

## Why it exists

<!-- DRAFT: Matthew to rewrite in his own words -->

I ran into this while working as a software engineer on an Expo React Native app: I couldn't find a dropdown I could animate. In December 2024 I opened [a pull request](https://github.com/hoaphantn7604/react-native-element-dropdown/pull/319) to add open and close animation to react-native-element-dropdown. One reviewer approved it and others asked for it, but it was never merged. This package is my answer to that problem. If react-native-element-dropdown already does what you need, it is well worth a look.

## Install

```sh
npm install react-native-motion-select
```

Works in Expo and bare apps. There is nothing native to link.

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

## Props

`T` is the type of your values: a string or a number.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `Option<T>[]` | required | The choices, in list order. Values must be unique. |
| `value` | `T \| null` | required | The selected value, or `null` for none. |
| `onChange` | `(value: T) => void` | required | Called with the new value once the list has closed. |
| `accessibilityLabel` | `string` | required | What screen readers call this select. |
| `placeholder` | `string` | `'Select…'` | Shown while nothing is selected. |
| `disabled` | `boolean` | `false` | Stops the list from opening. |
| `animation` | `'unfold' \| 'slide' \| 'fade'` | `'unfold'` | How the list appears. |
| `duration` | `number` | `200` | Animation length in milliseconds. `0` is instant. |
| `easing` | `(value: number) => number` | ease out | Timing curve of the animation. |
| `optionHeight` | `number` | `48` | Row height, scaled up with the phone's font size. |
| `maxHeight` | `number` | `320` | The tallest the list can be before it scrolls. |
| `insets` | `Insets` | `{ top: 0, bottom: 0 }` | Screen edges the list must stay clear of. |
| `renderTrigger` | `(props: RenderTriggerProps<T>) => ReactNode` | built in | Replaces the trigger's contents and styling. |
| `renderOption` | `(props: RenderOptionProps<T>) => ReactNode` | built in | Replaces a row's contents. |
| `style` | `StyleProp<ViewStyle>` | none | Style of the trigger. |
| `menuStyle` | `StyleProp<ViewStyle>` | none | Style of the list: background, border, shadow. |
| `testID` | `string` | none | Test ID of the trigger. |

An `Option<T>` is `{ label: string; value: T; disabled?: boolean }`.

## Animations

- `unfold`: the list is revealed outward from the edge of the trigger.
- `slide`: the list fades in while moving a short way from the trigger.
- `fade`: the list fades in where it is.

Closing runs the same animation in reverse. When reduced motion is on, the list always fades.

## Custom trigger and rows

`renderTrigger` gets `selected`, `isOpen`, `disabled` and `progress`. `renderOption` gets `option` and `isSelected`.

`progress` runs from 0 (closed) to 1 (open). It is native driven, so only use it for `transform` and `opacity`.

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

The trigger's contents sit inside the library's own `Pressable`, so don't put another pressable in them. A custom trigger also has to show its own disabled state. Screen readers read each row's `label`, whatever `renderOption` draws.

## Safe areas

Use `insets` to keep the list out from under the system bars and notch. If you already use [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context), pass its insets straight in. It is optional, and not a dependency of this package.

```tsx
const insets = useSafeAreaInsets();

<MotionSelect insets={insets} {...props} />
```

This is right with Android's edge-to-edge mode on or off, because those insets are zero wherever your app already stops at the system bars.

## Good to know

- `onChange` fires after the list has fully closed, so you can open your own modal from it. It does not fire when you choose the option that is already selected.
- Rows have a fixed height, so the list's size is known before it opens. That height grows with the phone's text size.
- A shadow in `menuStyle` is clipped by `unfold`. It shows with `slide` and `fade`.
- Avoid padding in `menuStyle`. Put it in `renderOption`.
- In Expo Go on Android 14, the bottom system bar turns black while the list is open. Standalone builds don't do this.

## Accessibility

Built in:

- The trigger is a combobox with your label, the current value, and its expanded and disabled states.
- Each row is a menu item with its selected and disabled states.
- When the list opens, screen reader focus moves to the selected row, or the first. After it closes, focus returns to the trigger.
- The iOS escape gesture and the Android back button close the list.
- Reduced motion switches the animation to `fade`.
- Rows grow with large text.

The roles and states are covered by tests, but nobody has tried VoiceOver or TalkBack on a device yet. Reports are welcome.

## How it works

The list lives in a React Native `Modal`, so it sits above everything without a provider. The trigger is measured, and a plain function decides whether the list goes above or below it. Only `transform` and `opacity` are animated, on the native driver. For `unfold`, a clipping window slides out from the trigger while its content slides the opposite way, so the list appears to stand still.

## Supported versions

So far it has run only on Expo SDK 58 (React Native 0.88): iOS on an iPhone, and Android 14 and 16 emulators. There is no web support yet.

## Not included yet

Multi-select, search, section headers, custom animation functions, web and a bottom sheet. Open an [issue](https://github.com/moflaky/react-native-motion-select/issues) if you need one.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
