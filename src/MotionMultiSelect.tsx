import { Select } from './Select';
import type { MotionMultiSelectProps } from './types';

/** Picks any number of options. The list stays open while you pick. */
export function MotionMultiSelect<T extends string | number>({
  value,
  onChange,
  ...props
}: MotionMultiSelectProps<T>) {
  return (
    <Select
      {...props}
      isMulti
      values={value}
      onPick={(picked) =>
        onChange(
          value.includes(picked)
            ? value.filter((each) => each !== picked)
            : [...value, picked]
        )
      }
    />
  );
}
