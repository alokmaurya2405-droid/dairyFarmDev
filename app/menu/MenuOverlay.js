import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useMenu } from '../../context/MenuContext';
import MenuPageContent from '../menu/index'; // reuse UI

export default function MenuOverlay() {
  const { open, setOpen } = useMenu();
  if (!open) return null;

  return (
    <View style={styles.root}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={() => setOpen(false)}
      />
      <View style={styles.panel}>
        <MenuPageContent />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'fixed', // 🔥 WEB
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999999,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  panel: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 450,
    height: '100%',
    backgroundColor: '#E2E0CB',
  },
});
