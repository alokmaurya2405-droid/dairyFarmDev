import React, { useEffect, useRef, useState } from 'react';
import { 
  StyleSheet, 
  TouchableOpacity, 
  View, 
  Animated, 
  Dimensions, 
  Platform 
} from 'react-native';
import { useMenu } from '../../context/MenuContext';
import MenuPageContent from './index'; 

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function MenuOverlay() {
  const { open, setOpen } = useMenu();
  // 1. Local state to control mounting/unmounting
  const [shouldRender, setShouldRender] = useState(open);
  const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  useEffect(() => {
    if (open) {
      setShouldRender(true); // Mount immediately
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // 2. Animate out first, then unmount
      Animated.timing(slideAnim, {
        toValue: SCREEN_WIDTH,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setShouldRender(false); // Unmount ONLY after animation finishes
      });
    }
  }, [open]);

  // 3. If not open and animation finished, show nothing
  if (!shouldRender) return null;

  const panelWidth = Platform.OS === 'web' ? 450 : SCREEN_WIDTH * 0.85;

  return (
    <View style={styles.root}>
      {/* Dimmed Backdrop */}
      <Animated.View 
        style={[
          styles.backdrop, 
          { 
            opacity: slideAnim.interpolate({ 
              inputRange: [0, SCREEN_WIDTH], 
              outputRange: [1, 0] 
            }) 
          }
        ]}
      >
        <TouchableOpacity 
          style={{ flex: 1 }} 
          activeOpacity={1} 
          onPress={() => setOpen(false)} 
        />
      </Animated.View>

      {/* Sliding Panel */}
      <Animated.View 
        style={[
          styles.panel, 
          { 
            width: panelWidth,
            transform: [{ translateX: slideAnim }] 
          }
        ]}
      >
        <MenuPageContent />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    // 🔥 Use absoluteFillObject to ensure it covers the screen only when shouldRender is true
    ...StyleSheet.absoluteFillObject,
    zIndex: 999999,
    elevation: 999999,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  panel: {
    height: '100%',
    backgroundColor: '#E2E0CB',
    elevation: 1000000,
    shadowColor: '#000',
    shadowOffset: { width: -5, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
});