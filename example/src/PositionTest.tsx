// Throwaway: proves a box inside a Modal can line up with a button outside it.
// Delete once the real component has its own example screens.
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
  type ViewStyle,
} from 'react-native';

type Rect = { x: number; y: number; width: number; height: number };

function measure(view: HostInstance): Promise<Rect> {
  return new Promise((resolve) => {
    view.measureInWindow((x, y, width, height) =>
      resolve({ x, y, width, height })
    );
  });
}

function describe({ x, y, width, height }: Rect) {
  return [x, y, width, height].map((n) => n.toFixed(1)).join(', ');
}

export function PositionTest() {
  return (
    <View style={styles.screen}>
      <TestButton label="Top" style={styles.top} />
      <TestButton label="Middle" style={styles.middle} />
      <TestButton label="Bottom" style={styles.bottom} />
    </View>
  );
}

function TestButton({ label, style }: { label: string; style: ViewStyle }) {
  const triggerRef = useRef<HostInstance>(null);
  const modalRootRef = useRef<HostInstance>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [rects, setRects] = useState<{ trigger: Rect; root: Rect }>();

  async function measureBoth() {
    if (!triggerRef.current || !modalRootRef.current) return;
    const [trigger, root] = await Promise.all([
      measure(triggerRef.current),
      measure(modalRootRef.current),
    ]);
    setRects({ trigger, root });
  }

  function close() {
    setIsOpen(false);
    setRects(undefined);
  }

  const left = rects && rects.trigger.x - rects.root.x;
  const top = rects && rects.trigger.y - rects.root.y;

  return (
    <>
      <View ref={triggerRef} style={[styles.button, style]}>
        <Pressable style={styles.fill} onPress={() => setIsOpen(true)}>
          <Text style={styles.buttonText}>{label}</Text>
        </Pressable>
      </View>

      <Modal
        transparent
        visible={isOpen}
        onShow={measureBoth}
        onRequestClose={close}
        // iOS modals are portrait-only unless told otherwise.
        supportedOrientations={['portrait', 'landscape']}
      >
        <View ref={modalRootRef} style={styles.fill}>
          <Pressable style={styles.fill} onPress={close} />
          {rects && left !== undefined && top !== undefined && (
            <>
              <View
                pointerEvents="none"
                style={[
                  styles.outline,
                  {
                    left,
                    top,
                    width: rects.trigger.width,
                    height: rects.trigger.height,
                  },
                ]}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.box,
                  {
                    left,
                    top: top + rects.trigger.height,
                    width: rects.trigger.width,
                  },
                ]}
              />
              <View pointerEvents="none" style={styles.readout}>
                <Text>x, y, width, height</Text>
                <Text>button: {describe(rects.trigger)}</Text>
                <Text>modal: {describe(rects.root)}</Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  fill: { flex: 1 },
  button: {
    position: 'absolute',
    height: 48,
    backgroundColor: '#ffd54f',
  },
  buttonText: { lineHeight: 48, textAlign: 'center' },
  top: { top: 70, left: 24, width: 160 },
  middle: { top: '50%', left: 80, right: 80 },
  bottom: { bottom: 110, right: 24, width: 200 },
  outline: { position: 'absolute', borderWidth: 2, borderColor: 'red' },
  box: { position: 'absolute', height: 60, backgroundColor: '#1e88e5' },
  readout: {
    position: 'absolute',
    top: '28%',
    alignSelf: 'center',
    padding: 8,
    backgroundColor: '#eeeeee',
  },
});
