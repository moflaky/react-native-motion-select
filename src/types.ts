import type { ReactNode, Ref } from 'react';
import type { Animated, ColorValue, StyleProp, ViewStyle } from 'react-native';

/** The safe area at the top and bottom of the screen that the list must avoid. */
export type Insets = { top: number; bottom: number };

export type Option<T extends string | number> = {
  label: string;
  value: T;
  disabled?: boolean;
  /** A second line under the label. */
  description?: string;
  /** Drawn before the label. */
  icon?: ReactNode;
};

export type MenuAnimation = 'pop' | 'unfold' | 'slide' | 'fade';

export type Theme = {
  /** The check mark, and the keyboard's outline in a browser. Follows `text` unless set. */
  accent: ColorValue;
  /** Behind the trigger and the list. */
  background: ColorValue;
  text: ColorValue;
  /** The placeholder, descriptions, and icons such as the arrow. */
  mutedText: ColorValue;
  border: ColorValue;
  /** Behind selected rows, and a row being pressed or under the mouse. */
  highlight: ColorValue;
  /** Corners of the trigger. The list and its rows follow it. */
  radius: number;
  /** The system font unless set. */
  fontFamily?: string;
};

export type RenderTriggerProps<T extends string | number> = {
  selected: Option<T> | null;
  isOpen: boolean;
  disabled: boolean;
  /**
   * 0 when closed, 1 when open. 'pop' goes slightly past 1 on the way.
   * Native driven: use it for transform and opacity only.
   */
  progress: Animated.Value;
};

/** Like RenderTriggerProps, with every selected option in the order it was picked. */
export type RenderMultiTriggerProps<T extends string | number> = Omit<
  RenderTriggerProps<T>,
  'selected'
> & { selected: Option<T>[] };

export type RenderOptionProps<T extends string | number> = {
  option: Option<T>;
  isSelected: boolean;
};

/** What a `ref` on the select gives you. */
export type MotionSelectHandle = {
  open: () => void;
  close: () => void;
};

/** What both selects share. */
export type CommonProps<T extends string | number> = {
  /** The choices, in the order they are listed. Values must be unique. */
  options: Option<T>[];
  /** Shows a search field above the options. */
  searchable?: boolean;
  /** Shown in the empty search field, and read by screen readers. Defaults to 'Search'. */
  searchPlaceholder?: string;
  /** Decides which options match. By default, looks for the text in labels and descriptions, ignoring case and accents. */
  filter?: (option: Option<T>, query: string) => boolean;
  /**
   * Shows the search field and leaves the searching to you: put what you find in
   * `options`. Called as the text changes, and with '' when the list closes.
   */
  onSearch?: (query: string) => void;
  /** Shows a spinner, in the search field if there are options to show already. */
  loading?: boolean;
  /** Shown when there is nothing to list. Defaults to 'No results'. */
  emptyText?: string;
  /** Shows a clear button while something is selected. Empty your value in it. */
  onClear?: () => void;
  /** What screen readers call the clear button. Defaults to 'Clear'. */
  clearLabel?: string;
  /** Called when the list opens, and once it has closed, after any onChange. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Opens and closes the list from your own code. */
  ref?: Ref<MotionSelectHandle>;
  /** What screen readers call this select. */
  accessibilityLabel: string;
  /** Shown while nothing is selected. Defaults to 'Select…'. */
  placeholder?: string;
  /** Stops the list from opening. Defaults to false. */
  disabled?: boolean;
  /** How the list appears. Always 'fade' when reduced motion is on. Defaults to 'pop'. */
  animation?: MenuAnimation;
  /** Length of the animation in milliseconds. 0 is instant. Defaults to 200. */
  duration?: number;
  /** Timing curve of the animation. Defaults to ease out, with a slight bounce for 'pop'. */
  easing?: (value: number) => number;
  /** Row height, scaled up with the phone's font size. Defaults to 48, or 60 with descriptions. */
  optionHeight?: number;
  /** The tallest the list can be before it scrolls. Defaults to 320. */
  maxHeight?: number;
  /** Space between the trigger and the list. Defaults to 6. */
  gap?: number;
  /** Screen edges the list must stay clear of. Defaults to none. */
  insets?: Insets;
  /** Which built-in colors to use. Defaults to 'auto', which follows the phone or browser. */
  colorScheme?: 'auto' | 'light' | 'dark';
  /** Changes any of the built-in colors, the corner radius or the font. */
  theme?: Partial<Theme>;
  /** Replaces a row's contents. Pressing and accessibility stay built in. */
  renderOption?: (props: RenderOptionProps<T>) => ReactNode;
  /** Style of the trigger. */
  style?: StyleProp<ViewStyle>;
  /** Style of the list: background, border, shadow and so on. */
  menuStyle?: StyleProp<ViewStyle>;
  /** Test ID of the trigger. */
  testID?: string;
};

export type MotionSelectProps<T extends string | number> = CommonProps<T> & {
  /** The selected option's value, or null for no selection. */
  value: T | null;
  /** Called with the new value once the list has closed. */
  onChange: (value: T) => void;
  /** Replaces the built-in trigger contents and styling. `style` still applies. */
  renderTrigger?: (props: RenderTriggerProps<T>) => ReactNode;
};

export type MotionMultiSelectProps<T extends string | number> =
  CommonProps<T> & {
    /** The selected options' values, or an empty list for no selection. */
    value: T[];
    /** Called with all the values on every tap, while the list stays open. */
    onChange: (value: T[]) => void;
    /** Replaces the built-in trigger contents and styling. `style` still applies. */
    renderTrigger?: (props: RenderMultiTriggerProps<T>) => ReactNode;
  };
