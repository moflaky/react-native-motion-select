import { numbers } from '../options';
import { Select } from '../Select';

export function LongList() {
  return <Select label="Number" options={numbers} initialValue="150" />;
}
