import { useId, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { simplify } from './matchesQuery';
import type { Option } from './types';

declare const matchMedia: (query: string) => { matches: boolean };

type Settings<T extends string | number> = {
  options: Option<T>[];
  values: T[];
  isMulti: boolean;
  label: string;
  hasSearch: boolean;
  query: string;
  loading: boolean;
  onSelect: (value: T) => void;
  onClose: () => void;
};

export type WebKeyEvent = {
  nativeEvent: {
    key: string;
    repeat?: boolean;
    isComposing?: boolean;
    altKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
  };
  preventDefault: () => void;
};

/**
 * What the list needs in a browser: arrow keys, typing to jump, and roles.
 *
 * Focus stays on the search field or the list, and `aria-activedescendant` says
 * which row the keyboard is on. Rows far away are not drawn, so they can't hold
 * the focus themselves. On phones, this does nothing.
 */
export function useWebList<T extends string | number>({
  options,
  values,
  isMulti,
  label,
  hasSearch,
  query,
  loading,
  onSelect,
  onClose,
}: Settings<T>) {
  const id = useId();
  // Where the keyboard has moved to. A new search starts over.
  const [moved, setMoved] = useState({ index: -1, query: '' });
  const typed = useRef({ text: '', time: 0 });
  // On a phone, focusing the field would cover half the screen with a keyboard.
  const [focuses] = useState(() =>
    Platform.OS === 'web' && hasSearch && matchMedia('(pointer: fine)').matches
      ? ('search' as const)
      : ('list' as const)
  );

  if (Platform.OS !== 'web') return { activeIndex: -1 };

  const canPick = (option?: Option<T>) => option && !option.disabled;
  const hasMoved = moved.index >= 0 && moved.query === query;
  // Rows from the last search may still show while loading. Enter must not pick
  // one of those.
  const firstMatch = loading ? -1 : options.findIndex(canPick);
  const index = hasMoved
    ? moved.index
    : query
      ? firstMatch
      : options.findIndex((option) => values.includes(option.value));
  // Before any key is pressed, the selected row already stands out.
  const activeIndex = hasMoved || query ? index : -1;

  function moveTo(next: number) {
    if (next >= 0) setMoved({ index: next, query });
  }

  /** Finds the row whose label starts with what was typed in quick succession. */
  function jumpTo(key: string) {
    const isNew = Date.now() - typed.current.time > 500;
    const text = (isNew ? '' : typed.current.text) + simplify(key);
    typed.current = { text, time: Date.now() };
    // Pressing one letter again and again goes through its rows.
    const isOneLetter = [...text].every((letter) => letter === text[0]);
    const start = isOneLetter ? index + 1 : Math.max(index, 0);
    const wanted = isOneLetter ? key : text;
    const matches = (option: Option<T>, at: number) =>
      at >= start && isMatch(option);
    const isMatch = (option: Option<T>) =>
      canPick(option) && simplify(option.label).startsWith(simplify(wanted));
    const next = options.findIndex(matches);
    moveTo(next >= 0 ? next : options.findIndex(isMatch));
  }

  function onKeyDown(event: WebKeyEvent) {
    const { key, repeat, isComposing, ...held } = event.nativeEvent;
    // Leave shortcuts alone, and keys that pick a character in a language like
    // Japanese.
    if (held.altKey || held.ctrlKey || held.metaKey || isComposing) return;

    const isTyping = Date.now() - typed.current.time < 500;
    const isPick = key === 'Enter' || (key === ' ' && !hasSearch && !isTyping);
    const option = options[index];

    if (isPick) {
      // A held key would pick again and again.
      if (option && canPick(option) && !repeat) onSelect(option.value);
    } else if (key === 'ArrowDown') {
      moveTo(options.findIndex((each, at) => at > index && canPick(each)));
    } else if (key === 'ArrowUp') {
      const end = index < 0 ? options.length : index;
      moveTo(options.findLastIndex((each, at) => at < end && canPick(each)));
    } else if (key === 'Tab') {
      onClose();
    } else if (hasSearch) {
      return;
    } else if (key === 'Home') {
      moveTo(options.findIndex(canPick));
    } else if (key === 'End') {
      moveTo(options.findLastIndex(canPick));
    } else if (key.length === 1) {
      jumpTo(key);
    } else {
      return;
    }
    event.preventDefault();
  }

  const rowId = (at: number) => `${id}-${at}`;
  const active = {
    'aria-activedescendant': index >= 0 ? rowId(index) : undefined,
  };

  return {
    focuses,
    activeIndex,
    rowId,
    searchProps: {
      ...active,
      // React Native Web's text field has no onKeyDown. This gets the same keys.
      'onKeyPress': onKeyDown,
      'role': 'combobox',
      'aria-autocomplete': 'list',
      'aria-controls': id,
      'aria-expanded': true,
    },
    // React Native has no types for some of these.
    listProps: {
      ...active,
      id,
      onKeyDown,
      'role': 'listbox',
      'aria-label': label,
      'aria-multiselectable': isMulti,
      'tabIndex': hasSearch ? -1 : 0,
      // Clicking a row must not take the focus from the search field.
      'onMouseDown': (event: WebKeyEvent) => event.preventDefault(),
    } as object,
  };
}
