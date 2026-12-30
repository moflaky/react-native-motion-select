import { useEffect, useRef, useState } from 'react';

import type { Option } from './types';

type Settings<T extends string | number> = {
  options: Option<T>[];
  filter: (option: Option<T>, query: string) => boolean;
  onSearch?: (query: string) => void;
};

/** The search text, and the options that match it. Lasts until the list closes. */
export function useSearch<T extends string | number>({
  options,
  filter,
  onSearch,
}: Settings<T>) {
  const [query, setQuery] = useState('');
  const latest = useRef({ query, onSearch });
  useEffect(() => {
    latest.current = { query, onSearch };
  });

  // The next opening starts with an empty field, so the app should start over too.
  useEffect(
    () => () => {
      if (latest.current.query) latest.current.onSearch?.('');
    },
    []
  );

  return {
    query,
    search: (text: string) => {
      setQuery(text);
      onSearch?.(text);
    },
    // With onSearch, the app has already picked the options that match.
    shown:
      query && !onSearch
        ? options.filter((option) => filter(option, query))
        : options,
  };
}
