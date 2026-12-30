import { AccessibilityInfo, Platform, type HostInstance } from 'react-native';

/** Moves screen reader focus on phones, and keyboard focus on the web. */
export function moveFocus(target: HostInstance | null) {
  if (!target) return;
  if (Platform.OS === 'web') {
    // React Native for Web 0.21 has no sendAccessibilityEvent.
    target.focus();
  } else {
    AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
  }
}
