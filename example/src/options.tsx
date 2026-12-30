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

export const countries = [
  'Argentina, Buenos Aires',
  'Australia, Canberra',
  'Austria, Vienna',
  'Belgium, Brussels',
  'Brazil, Brasília',
  'Canada, Ottawa',
  'Chile, Santiago',
  'Colombia, Bogotá',
  'Denmark, Copenhagen',
  'Egypt, Cairo',
  'Finland, Helsinki',
  'France, Paris',
  'Germany, Berlin',
  'Greece, Athens',
  'Iceland, Reykjavík',
  'India, New Delhi',
  'Ireland, Dublin',
  'Italy, Rome',
  'Japan, Tokyo',
  'Kenya, Nairobi',
  'Mexico, Mexico City',
  'Morocco, Rabat',
  'New Zealand, Wellington',
  'Norway, Oslo',
  'Peru, Lima',
  'Poland, Warsaw',
  'Portugal, Lisbon',
  'South Korea, Seoul',
  'Spain, Madrid',
  'Sweden, Stockholm',
  'Thailand, Bangkok',
  'Vietnam, Hanoi',
].map((country) => {
  const [label = '', description] = country.split(', ');
  return { label, value: label, description };
});
