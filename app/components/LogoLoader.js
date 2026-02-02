import { Image, Modal, StyleSheet, Text, View } from 'react-native';

const NAVY = "#001F54";

const LogoLoader = ({ visible, message = "Loading..." }) => {
  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.loadingOverlayContainer}>
        <View style={styles.blurView}>
          <View style={styles.loadingContent}>
            {/* Using your specific logo path and style */}
            <Image 
              source={require('../../assets/images/logo.png')} 
              style={styles.loadingLogo}
              resizeMode="contain"
            />
            {/* Added a spinner to match the "Activity" feeling */}
           
            <Text style={styles.loadingText}>{message}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  loadingOverlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  blurView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Slightly darker for better contrast
  },
  loadingContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLogo: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
});

export default LogoLoader;