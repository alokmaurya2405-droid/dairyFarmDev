import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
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
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function ProfileContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  // Initialize state with real user data from AuthContext
  const [formData, setFormData] = useState({
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Sync state if user data loads after initial render
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleSave = () => {
    // Mapping back to the API format (using user_id/customer_id)
    const payload = {
      ...formData,
      customer_id: user?.customer_id
    };
    
    console.log('Sending to API:', payload);
    // Add your API update logic here
    
    router.replace("/"); 
  };

  const renderInput = (label, value, key, placeholder) => (
    <View style={[styles.inputGroup, isMobile ? styles.fullWidth : styles.halfWidth]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => setFormData({ ...formData, [key]: text })}
        placeholder={placeholder}
        keyboardType={key === 'email' ? 'email-address' : (key === 'phone' ? 'phone-pad' : 'default')}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <SootheHeader /> 

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.formWrapper}>
            <Text style={styles.pageTitle}>Edit Profile</Text>
            
            <View style={[styles.row, isMobile && styles.column]}>
              {renderInput('First Name', formData.firstName, 'firstName', 'Enter first name')}
              {renderInput('Last Name', formData.lastName, 'lastName', 'Enter last name')}
            </View>

            <View style={[styles.row, isMobile && styles.column]}>
              {renderInput('Email ID', formData.email, 'email', 'Enter email')}
              {renderInput('Phone No', formData.phone, 'phone', 'Enter phone number')}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Ensure the page is only accessible when logged in
export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF', // Matches the clean white background
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  formWrapper: {
    width: '100%',
    maxWidth: 1000,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 20,
  },
  fullWidth: {
    width: '100%',
  },
  halfWidth: {
    width: '48%', // Two column layout for desktop
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    padding: 16,
    fontSize: 14,
    backgroundColor: '#FFF',
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 30,
  },
  saveButton: {
    backgroundColor: '#02225D', // Brand dark blue
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
});