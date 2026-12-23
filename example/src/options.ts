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
