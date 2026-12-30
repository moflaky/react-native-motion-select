# Contributing

Open an issue before you start on a large feature.

## Setup

You need Node 24.

```sh
npm install
npm run example
```

`npm run example` starts the example app. Open it in Expo Go on your phone.

## Checks

```sh
npm run check
```

This runs lint, type checking, tests and the build. It is exactly what CI runs.

## Source files

- `src/index.ts`: the public exports.
- `src/types.ts`: the public types and prop documentation.
- `src/MotionSelect.tsx`: the component, which joins the parts below.
- `src/Trigger.tsx`: the button that opens the list.
- `src/Menu.tsx`: the modal, and measuring where the trigger is.
- `src/OptionList.tsx` and `src/OptionRow.tsx`: the list and its rows.
- `src/SearchField.tsx` and `src/matchesQuery.ts`: the search field, and what counts as a match.
- `src/useKeyboardTop.ts`: where the keyboard is.
- `src/useMenuPhase.ts`: opening, closing and waiting for the keyboard.
- `src/useMenuAnimation.ts`: the animations and the reduced motion setting.
- `src/getMenuPosition.ts`: plain functions that place the list above or below the trigger, and clear of the keyboard.
- `src/useTheme.ts`: the built-in colors, and changes to them.
- `src/marks.tsx`: the arrow, check mark and other small shapes, drawn without an icon library.
- `src/moveFocus.ts`: moves focus for screen readers, and for the keyboard on the web.
- `src/__tests__/`: the tests.

## House rules

- No runtime dependencies.
- Animate only `transform` and `opacity`, on the native driver.
- Strict TypeScript, without `any`.
- Comments explain why. A platform workaround links to its source.
- Tests check what the user sees. No snapshots.
- Before a file grows much past 150 to 200 lines, question the design.

## Pull requests

For visual changes, say which devices you tried.
