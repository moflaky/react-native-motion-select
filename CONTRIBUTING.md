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
- `src/MotionSelect.tsx`: the trigger, and opening, closing and selection.
- `src/Menu.tsx`: the modal and the list.
- `src/useMenuAnimation.ts`: the animations and the reduced motion setting.
- `src/getMenuPosition.ts`: a plain function that places the list above or below the trigger.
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
