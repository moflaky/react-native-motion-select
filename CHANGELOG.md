# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.2.0] - Unreleased

### Upgrading from 0.1.0

No prop was renamed or removed, but the select looks different:

- It follows the phone's dark mode. If your app is always light, or you gave the select a light background in `style` or `menuStyle`, set `colorScheme="light"`. Otherwise its text turns light too when the phone is dark.
- The list opens with `pop`. Set `animation="unfold"` to keep the old one.
- The list floats 6 points from the trigger. Set `gap={0}` to have them touch.
- With `pop`, the `progress` that `renderTrigger` gets goes slightly past 1.

npm does not update `^0.1.0` to this version by itself. Run `npm install react-native-motion-select@latest`.

### Added

- `MotionMultiSelect`, for picking several options.
- Search, with `searchable`, `searchPlaceholder`, `filter` and `emptyText`.
- Searching on a server, with `onSearch` and `loading`.
- Web support for Expo apps, with arrow keys, typing to jump and hover.
- Light and dark colors, with `colorScheme` and `theme`.
- `icon` and `description` for options.
- A clear button, with `onClear` and `clearLabel`.
- `open()` and `close()` through `ref`, and `onOpenChange`.
- The `pop` animation, and `gap`.

### Changed

- A new look, with a check mark and a highlight on what is selected.
- `pop` is the default animation.

### Fixed

- `unfold` no longer cuts off the list's shadow.

## [0.1.0] - 2026-12-29

### Added

- `MotionSelect`, a select whose list animates open and closed.
- Three animations: `unfold`, `slide` and `fade`. Reduced motion always uses `fade`.
- A list that opens above or below the trigger, depending on the room.
- Custom trigger and row rendering.
- Screen reader roles, states and focus handling.
- No runtime dependencies.
