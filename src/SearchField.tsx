import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { Magnifier } from './marks';
import type { Theme } from './types';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  loading: boolean;
  height: number;
  theme: Theme;
};

export function SearchField({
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
  input: { flex: 1, alignSelf: 'stretch', paddingVertical: 0, fontSize: 16 },
});
