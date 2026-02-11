import React, { useEffect, useRef, useState } from 'react';
import { 
  StyleSheet, 
  TouchableOpacity, 
  View, 
  Animated, 
  Platform,
  useWindowDimensions 
} from 'react-native';
import { useMenu } from '../../context/MenuContext';
import MenuPageContent from './index'; 

export default function MenuOverlay() {
  const { open, setOpen } = useMenu();
  const { width: SCREEN_WIDTH } = useWindowDimensions(); // 🔥 Hook makes it responsive
  
  const [shouldRender, setShouldRender] = useState(open);
  // Initialize at SCREEN_WIDTH so it starts off-screen
  const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  // Handle Animation logic
  useEffect(() => {
    if (open) {
      setShouldRender(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_WIDTH,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setShouldRender(false);
      });
    }
  }, [open, SCREEN_WIDTH]); // Re-run if screen width changes while open

  // If window resizes while closed, update the hidden position immediately
  useEffect(() => {
    if (!open) {
      slideAnim.setValue(SCREEN_WIDTH);
    }
  }, [SCREEN_WIDTH]);

  if (!shouldRender) return null;

  // Responsive Width Logic
  // Desktop: Fixed width (450) unless the window is smaller than 450
  // Mobile: 85% of screen
  const isDesktop = Platform.OS === 'web' && SCREEN_WIDTH > 768;
  const panelWidth = isDesktop 
    ? Math.min(450, SCREEN_WIDTH * 0.9) 
    : SCREEN_WIDTH * 0.85;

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
    // Ensure content doesn't overflow on very small heights
    overflow: 'hidden', 
  },
});