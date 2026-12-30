import { useState } from 'react';
import { Button, Modal, StyleSheet, Text, View } from 'react-native';
import { MotionSelect } from 'react-native-motion-select';

import { sizes } from '../options';
import { colors, space, useScreenPadding } from '../theme';

export function OpensModal() {
  const [value, setValue] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const { top, bottom } = useScreenPadding();

  return (
    <>
      <MotionSelect
        options={sizes}
        value={value}
        onChange={(chosen) => {
          setValue(chosen);
          setVisible(true);
        }}
        accessibilityLabel="Size"
        colorScheme="light"
        insets={{ top, bottom }}
      />
      <Modal
        visible={visible}
        animationType="slide"
        // iOS modals are portrait-only unless told otherwise.
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modal}>
          <Text style={styles.text}>You chose {value}.</Text>
          <Button
            title="Close"
            accessibilityLabel="Close"
            color={colors.text}
            onPress={() => setVisible(false)}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modal: {
    flex: 1,
    justifyContent: 'center',
    gap: space.l,
    padding: space.l,
    backgroundColor: 'white',
  },
  text: { color: colors.text, fontSize: 18, textAlign: 'center' },
});
