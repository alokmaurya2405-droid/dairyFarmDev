import { useRouter } from 'expo-router';
import { Mail, MessageCircle, Send, Twitter, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useMenu } from '../../context/MenuContext';

const NAVY = "#001F54";
const MENU_BG = "#E5E3CD";
const BORDER_COLOR = "#D6D4BD";

export default function MenuPage() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { setOpen } = useMenu();
  const { width, height } = useWindowDimensions();

  const [referExpanded, setReferExpanded] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // --- BREAKPOINTS ---
  const isSmallDevice = width < 375 || height < 600; 
  const isTablet = width >= 768;

  // --- DYNAMIC STYLING ---
  const responsiveFontSize = isSmallDevice ? 15 : isTablet ? 20 : 18;
  const itemVerticalPadding = isSmallDevice ? 14 : 20;

  useEffect(() => {
    if (!user) {
      setOpen(false);
      router.replace('../screens/RegisterScreen');
    }
  }, [user]);

  if (!user) return null;

  const navigateFromMenu = (path) => {
    setOpen(false);
    setTimeout(() => router.push(path), 100);
  };

  return (
    <View style={styles.menuContent}>
      {/* 1. Header Area - Adjusted for small screens */}
      <View style={[styles.menuHeader, { paddingTop: Platform.OS === 'ios' ? (isSmallDevice ? 40 : 60) : 30 }]}>
        <TouchableOpacity 
          onPress={() => setOpen(false)} 
          style={styles.closeIcon}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <X size={isSmallDevice ? 22 : 26} color="#333" />
        </TouchableOpacity>
      </View>

      {/* 2. Scrollable List - flex: 1 ensures it fills middle space */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        bounces={false}
        style={styles.flexOne}
        contentContainerStyle={styles.scrollContent}
      >
        <MenuItem 
          title="Home" 
          fontSize={responsiveFontSize} 
          paddingV={itemVerticalPadding} 
          onPress={() => navigateFromMenu('/')} 
        />
        <MenuItem 
          title="Refer to friend" 
          fontSize={responsiveFontSize} 
          paddingV={itemVerticalPadding} 
          onPress={() => setReferExpanded(!referExpanded)} 
        />

        {referExpanded && (
          <View style={[styles.iconRow, { gap: isSmallDevice ? 10 : 15 }]}>
            <Social><Mail size={isSmallDevice ? 16 : 18} color="#fff" /></Social>
            <Social><MessageCircle size={isSmallDevice ? 16 : 18} color="#fff" /></Social>
            <Social><Twitter size={isSmallDevice ? 16 : 18} color="#fff" /></Social>
            <Social><Send size={isSmallDevice ? 16 : 18} color="#fff" /></Social>
          </View>
        )}

        <MenuItem title="Update Info" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => navigateFromMenu('/menu/profile')} />
        <MenuItem title="My Orders" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => navigateFromMenu('/menu/orders')} />
        <MenuItem title="My Address" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => navigateFromMenu('/menu/address')} />
        <MenuItem title="Subscriptions" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => navigateFromMenu('/menu/subscriptions')} />
        <MenuItem title="Change Password" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => navigateFromMenu('/menu/change-password')} />
        <MenuItem title="Logout" fontSize={responsiveFontSize} paddingV={itemVerticalPadding} onPress={() => setShowLogoutModal(true)} />
      </ScrollView>

      {/* 3. Footer - Only shows logo if height is sufficient to avoid overlap */}
      {height > 500 && (
        <View style={[styles.footer, { paddingVertical: isSmallDevice ? 15 : 25 }]}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={[styles.logo, { height: isSmallDevice ? 100 : 100 }]}
            resizeMode="contain"
          />
        </View>
      )}

      {/* Logout Modal */}
      <Modal visible={showLogoutModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.alertCard, { width: isTablet ? 400 : '85%' }]}>
            <Text style={[styles.alertTitle, { fontSize: isSmallDevice ? 16 : 18 }]}>
              Are you sure to logout?
            </Text>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalBtnNo} onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.modalBtnTextNo}>NO</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnYes} onPress={async () => { await logout(); setOpen(false); }}>
                <Text style={styles.modalBtnTextYes}>YES</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const MenuItem = ({ title, onPress, fontSize, paddingV }) => (
  <TouchableOpacity 
    style={[styles.menuItem, { paddingVertical: paddingV }]} 
    onPress={onPress}
  >
    <Text style={[styles.menuText, { fontSize }]}>{title}</Text>
  </TouchableOpacity>
);

const Social = ({ children }) => <View style={styles.socialCircle}>{children}</View>;

const styles = StyleSheet.create({
  menuContent: {
    flex: 1,
    backgroundColor: MENU_BG,
  },
  menuHeader: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  menuItem: { 
    borderBottomWidth: 1, 
    borderBottomColor: BORDER_COLOR 
  },
  menuText: { 
    color: '#1f1f1f',
    fontWeight: '500'
  },
  iconRow: { 
    flexDirection: 'row', 
    paddingVertical: 15,
    flexWrap: 'wrap'
  },
  socialCircle: { 
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: '#0a1f44', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: BORDER_COLOR,
    alignItems: 'center',
    width: '100%',
    marginBottom : 40,
  },
  logo: {
    width: 100,
    opacity: 0.7,
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  alertCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  alertTitle: { fontWeight: '700', marginBottom: 20, color: '#000' },
  modalButtonRow: { flexDirection: 'row', gap: 10, width: '100%' },
  modalBtnNo: { flex: 1, borderWidth: 1, borderColor: NAVY, padding: 12, borderRadius: 8, alignItems: 'center' },
  modalBtnYes: { flex: 1, backgroundColor: NAVY, padding: 12, borderRadius: 8, alignItems: 'center' },
  modalBtnTextNo: { color: NAVY, fontWeight: 'bold' },
  modalBtnTextYes: { color: '#fff', fontWeight: 'bold' },
});