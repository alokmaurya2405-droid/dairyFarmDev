import { useRouter } from 'expo-router';
import { Mail, MessageCircle, Send, Twitter } from 'lucide-react-native';
import { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useMenu } from '../../context/MenuContext';

export default function MenuPage() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { setOpen } = useMenu();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [referExpanded, setReferExpanded] = useState(false);

  if (!user) {
    setOpen(false);
    router.replace('/signin');
    return null;
  }

  const navigateFromMenu = (path) => {
    setOpen(false);
    setTimeout(() => router.push(path), 100);
  };

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.replace('/signin');
  };

  return (
    <View style={styles.overlayRoot}>
      {/* BACKDROP */}
      <TouchableOpacity
        style={styles.dimOverlay}
        activeOpacity={1}
        onPress={() => setOpen(false)}
      />

      {/* MENU PANEL */}
      <View
        style={[
          styles.menuPanel,
          isMobile ? styles.mobileWidth : styles.desktopWidth,
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <MenuItem title="Home" onPress={() => navigateFromMenu('/')} />
          <MenuItem
            title="Refer to friend"
            onPress={() => setReferExpanded(!referExpanded)}
          />

          {referExpanded && (
            <View style={styles.iconRow}>
              <Social><Mail size={18} color="#fff" /></Social>
              <Social><MessageCircle size={18} color="#fff" /></Social>
              <Social><Twitter size={18} color="#fff" /></Social>
              <Social><Send size={18} color="#fff" /></Social>
            </View>
          )}

          <MenuItem title="Update Info" onPress={() => navigateFromMenu('/menu/profile')} />
          <MenuItem title="My Orders" onPress={() => navigateFromMenu('/menu/orders')} />
          <MenuItem title="My Address" onPress={() => navigateFromMenu('/menu/address')} />
          <MenuItem title="Subscriptions" onPress={() => navigateFromMenu('/menu/subscriptions')} />
          <MenuItem title="Change Password" onPress={() => navigateFromMenu('/menu/change-password')} />
          <MenuItem title="Logout" onPress={handleLogout} />
        </ScrollView>

        {/* LOGO */}
        <View style={styles.logoWrapper}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </View>
    </View>
  );
}

/* ================= COMPONENTS ================= */

const MenuItem = ({ title, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <Text style={styles.menuText}>{title}</Text>
  </TouchableOpacity>
);

const Social = ({ children }) => (
  <View style={styles.socialCircle}>{children}</View>
);

/* ================= STYLES (SCREENSHOT MATCHED) ================= */

const styles = StyleSheet.create({
  overlayRoot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
  },
  dimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)', // darker like screenshot
  },

  menuPanel: {
    position: 'absolute',
    right: 0,
    top: 0,
    height: '100%',
    backgroundColor: '#E8E6CF', // beige tone from screenshot
    borderLeftWidth: 1,
    borderLeftColor: '#CFCDB5',
  },
  desktopWidth: {
    width: 420,
  },
  mobileWidth: {
    width: '85%',
  },

  menuItem: {
    paddingVertical: 22,
    paddingHorizontal: 28,
    borderBottomWidth: 1,
    borderBottomColor: '#D4D1B8',
  },
  menuText: {
    fontSize: 20,
    color: '#1f1f1f',
    fontWeight: '400',
  },

  iconRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#D4D1B8',
  },
  socialCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0a1f44',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoWrapper: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    opacity: 1,
  },
});
