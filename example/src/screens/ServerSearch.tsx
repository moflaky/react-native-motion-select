import { useEffect, useState } from 'react';

import { cities, countries } from '../options';
import { Select } from '../Select';

export function ServerSearch() {
  return (
    <>
      <SearchesTheServer />
      <LoadsWhenOpened />
    </>
  );
}

function SearchesTheServer() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<typeof countries>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    // Waits until typing pauses, then ignores an answer that arrives too late.
    const timer = setTimeout(async () => {
      const found = await fetchCountries(query);
      if (!isCurrent) return;
      setResults(found);
      setLoading(false);
    }, 300);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <Select
      label="Searches a pretend server"
      options={results}
      loading={loading}
      onSearch={(text) => {
        setQuery(text);
        setLoading(true);
      }}
    />
  );
}

function LoadsWhenOpened() {
  const [options, setOptions] = useState<typeof cities>([]);

  return (
    <Select
      label="Loads when first opened"
      options={options}
      loading={options.length === 0}
      onOpenChange={async (isOpen) => {
        if (!isOpen || options.length > 0) return;
        await wait(1500);
        setOptions(cities);
      }}
    />
  );
}

async function fetchCountries(query: string) {
  await wait(700);
  return countries.filter(({ label }) =>
    label.toLowerCase().includes(query.toLowerCase())
  );
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(), ms));
