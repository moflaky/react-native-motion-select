# Contributing

Open an issue before you start on a large feature.

## Setup

You need Node 24.

```sh
npm install
npm run example
```

`npm run example` starts the example app. Open it in Expo Go on your phone, or press `w` for a browser.

## Checks

```sh
npm run check
```

This runs lint, type checking, tests and the build. It is exactly what CI runs.

## Source files

- `src/index.ts`: the public exports.
- `src/types.ts`: the public types and prop documentation.
- `src/MotionSelect.tsx` and `src/MotionMultiSelect.tsx`: the two components, for one choice or several.
- `src/Select.tsx`: what they share, which joins the parts below.
- `src/Trigger.tsx`: the button that opens the list.
- `src/Menu.tsx`: the modal, and measuring where the trigger is.
- `src/OptionList.tsx`, `src/OptionRows.tsx`, `src/OptionRow.tsx` and `src/EmptyList.tsx`: the list, its rows, and what shows without any.
- `src/SearchField.tsx`, `src/useSearch.ts` and `src/matchesQuery.ts`: the search field, the search itself, and what counts as a match.
- `src/useListPosition.ts` and `src/useKeyboardTop.ts`: where the list goes, and staying clear of the keyboard.
- `src/useMenuPhase.ts`: opening, closing and waiting for the keyboard.
- `src/useMenuAnimation.ts`: the animations and the reduced motion setting.
- `src/getMenuPosition.ts`: the plain functions behind that.
- `src/useTheme.ts`: the built-in colors, and changes to them.
- `src/marks.tsx`: the arrow, check mark and other small shapes, drawn without an icon library.
- `src/useWebList.ts`: arrow keys, typing to jump, and roles for a browser. It does nothing on phones.
- `src/useStillPage.web.ts` and `src/useKeyboardTop.web.ts`: what a browser does differently. Phones get the file without `.web`.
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
