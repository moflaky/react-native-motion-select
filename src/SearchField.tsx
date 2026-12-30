import type { RefObject } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  TextInput,
  View,
  type HostInstance,
} from 'react-native';

import { Magnifier } from './marks';
import type { Theme } from './types';

type SearchFieldProps = {
  /** Gets the text field. */
  focusRef?: RefObject<HostInstance | null>;
  webProps?: object;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  loading: boolean;
  height: number;
  theme: Theme;
};

export function SearchField({
  focusRef,
  webProps,
  value,
  onChangeText,
  placeholder,
  loading,
  height,
  theme,
}: SearchFieldProps) {
  return (
    <View style={[styles.field, { height, borderColor: theme.border }]}>
      <Magnifier color={theme.mutedText} />
      <TextInput
        ref={(input) => {
          if (focusRef) focusRef.current = input;
        }}
        {...webProps}
        style={[
          styles.input,
          { color: theme.text, fontFamily: theme.fontFamily },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.mutedText}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      {loading && (
        <ActivityIndicator
          size="small"
          color={theme.mutedText}
          testID="motion-select-spinner"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
  },
  // Android adds its own padding, which would cut the text off.
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingVertical: 0,
    fontSize: 16,
    // The text cursor shows the focus, so the browser need not draw a box.
    outlineWidth: 0,
    outlineStyle: 'solid',
  },
});
