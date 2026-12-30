import { Select } from './Select';
import type { MotionSelectProps } from './types';

/** Picks one option. The list closes, and then onChange gets the new value. */
export function MotionSelect<T extends string | number>({
  value,
  onChange,
  renderTrigger,
  ...props
}: MotionSelectProps<T>) {
  return (
    <Select
      {...props}
      isMulti={false}
      values={value === null ? [] : [value]}
      onPick={(picked) => {
        if (picked !== value) onChange(picked);
      }}
      renderTrigger={
        renderTrigger &&
        (({ selected, ...state }) =>
          renderTrigger({ ...state, selected: selected[0] ?? null }))
      }
    />
  );
}
