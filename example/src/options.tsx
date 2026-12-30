import { CodeTile } from './CodeTile';

export const sizes = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
  { label: 'Extra large (sold out)', value: 'xl', disabled: true },
];

export const numbers = Array.from({ length: 200 }, (_, index) => ({
  label: `Number ${index + 1}`,
  value: String(index + 1),
}));

export const cities = [
  ['LIS', 'Lisbon', 'Portugal'],
  ['OSL', 'Oslo', 'Norway'],
  ['LIM', 'Lima', 'Peru'],
  ['CAI', 'Cairo', 'Egypt'],
  ['FCO', 'Rome', 'Italy'],
  ['LJU', 'Ljubljana', 'Slovenia'],
  ['KIX', 'Osaka', 'Japan'],
  ['YUL', 'Montréal', 'Canada'],
].map(([code = '', label = '', description]) => ({
  label,
  value: code,
  description,
  icon: <CodeTile code={code} />,
}));
