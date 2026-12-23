import { useState } from 'react';
import { Button, Modal, StyleSheet, View } from 'react-native';

import { sizes } from '../options';
import { Select } from '../Select';
import { colors, space, useScreenPadding } from '../theme';

export function InsideModal() {
  const [visible, setVisible] = useState(false);
  const { top, bottom, horizontal } = useScreenPadding();
  const padding = {
    paddingTop: top,
    paddingBottom: bottom,
    paddingHorizontal: horizontal,
  };

  return (
    <>
      <Button
        title="Open modal"
        accessibilityLabel="Open modal"
        color={colors.text}
        onPress={() => setVisible(true)}
      />
      <Modal
        visible={visible}
        animationType="slide"
        // iOS modals are portrait-only unless told otherwise.
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setVisible(false)}
      >
        <View style={[styles.modal, padding]}>
          <Select label="Size" options={sizes} />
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
  modal: { flex: 1, gap: space.l, backgroundColor: 'white' },
});
