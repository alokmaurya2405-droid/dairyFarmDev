import { useRouter } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

// 1. Import Auth Context and Protected Route
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function ChangePasswordContent() {
  const router = useRouter();
  const { user } = useAuth(); // Access user for customer_id
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [passwords, setPasswords] = useState({
    old: '',
    new: '',
    confirm: '',
  });

  const handleUpdate = async () => {
    // 2. Validation
    if (!passwords.old || !passwords.new || !passwords.confirm) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      // 3. Prepare payload using the real customer_id
      const payload = {
        customer_id: user?.customer_id,
        old_password: passwords.old,
        new_password: passwords.new
      };

      console.log('API Payload:', payload);
      
      // Call your API here (e.g., updatePasswordApi(payload))
      
      Alert.alert("Success", "Password changed successfully", [
        { text: "OK", onPress: () => router.replace("/") }
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to update password. Please try again.");
    }
  };

  const renderPasswordField = (label, value, key, show, setShow) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) => setPasswords({ ...passwords, [key]: text })}
          placeholder={`Enter ${label}`}
          secureTextEntry={!show}
          underlineColorAndroid="transparent"
          autoCapitalize="none" // Important for passwords
        />
        <TouchableOpacity onPress={() => setShow(!show)} style={styles.eyeBtn}>
          {show ? <EyeOff size={20} color="#AAA" /> : <Eye size={20} color="#AAA" />}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <SootheHeader />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
          <View style={[styles.card, isMobile ? styles.cardMobile : styles.cardDesktop]}>
            
            {/* Left Blue Panel */}
            <View style={[styles.bluePanel, isMobile ? styles.bluePanelMobile : styles.bluePanelDesktop]}>
              <View style={styles.headerIconBox}>
                <View style={styles.iconCircle}>
                  <Text style={styles.iconText}>🔑</Text>
                </View>
                <Text style={styles.panelTitle}>Change{"\n"}Password</Text>
              </View>
              {!isMobile && (
                <View style={styles.imageContainer}>
                  <Image 
                    source={require('../../assets/images/welcome-card.png')} 
                    style={styles.welcomeImage}
                    resizeMode="contain"
                  />
                </View>
              )}
            </View>

            {/* Right Form Panel */}
            <View style={[styles.formPanel, isMobile ? styles.formMobile : styles.formDesktop]}>
              {renderPasswordField('Old Password', passwords.old, 'old', showOld, setShowOld)}
              {renderPasswordField('New Password', passwords.new, 'new', showNew, setShowNew)}
              {renderPasswordField('Confirm Password', passwords.confirm, 'confirm', showConfirm, setShowConfirm)}

              <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
                <Text style={styles.updateBtnText}>CHANGE PASSWORD</Text>
              </TouchableOpacity>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// 4. Protect the Screen
export default function ChangePasswordScreen() {
  return (
    <ProtectedRoute>
      <ChangePasswordContent />
    </ProtectedRoute>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  
  card: {
    backgroundColor: '#FFF',
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEE',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  cardDesktop: { flexDirection: 'row', width: '95%', maxWidth: 900, height: 550 },
  cardMobile: { width: '100%', maxWidth: 450 },

  bluePanel: { backgroundColor: '#02225D', padding: 30 },
  bluePanelDesktop: { flex: 1, justifyContent: 'space-between' },
  bluePanelMobile: { width: '100%' },

  headerIconBox: { alignItems: 'flex-start' },
  iconCircle: { 
    width: 50, height: 50, 
    backgroundColor: '#E6E6DA', 
    borderRadius: 25, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  iconText: { fontSize: 24 },
  panelTitle: { color: '#FFF', fontSize: 26, fontWeight: '700', lineHeight: 32 },

  imageContainer: { width: '110%', height: '50%', alignSelf: 'center', marginBottom: -20 },
  welcomeImage: { width: '100%', height: '100%' },

  formPanel: { backgroundColor: '#FFF', justifyContent: 'center' },
  formDesktop: { flex: 1.2, paddingHorizontal: 50 },
  formMobile: { padding: 30 },

  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 15,
  },
  input: { 
    flex: 1, 
    paddingVertical: 12, 
    fontSize: 14,
    // Removes the blue focus border on web
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  eyeBtn: { padding: 5 },

  updateBtn: { 
    backgroundColor: '#02225D', 
    padding: 16, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 10 
  },
  updateBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});