import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';

import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

export default function RegisterScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 1024;
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCityExpanded, setIsCityExpanded] = useState(false);
  const [selectedCity, setSelectedCity] = useState("Please Select");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const cities = ["Please Select", "Surat", "Gandhinagar", "Ahmedabad"];

  const SIDE_IMAGE = "https://dairyfarm.alakmalak.ca/static/media/register-img.e97569897a451bdd1716.png";
  const HIDE_EYE = "https://dairyfarm.alakmalak.ca/static/media/hide.54b3107d160578572bcc.png";
  const NORMAL_EYE = "https://dairyfarm.alakmalak.ca/static/media/plus.956dd5aa572221bccd5c.png";

  const handleSignIn = () => router.push('/screens/LoginScreen');
  const handleTermsAndConditions = () => router.push('../components/TermsAndConditions');

  return (
    <View style={styles.mainContainer}>
      <LogoLoader visible={loading} />
      
      {/* Header is now part of the scroll flow, not fixed */}
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <SootheHeader />
        
        <View style={[styles.card, { flexDirection: isDesktop ? 'row' : 'column' }]}>
          
          {/* LEFT SECTION: BRANDING */}
          {isDesktop && (
            <View style={styles.leftBranding}>
              <View style={styles.iconCircle}>
                <Image 
  source={require('../../assets/images/personadd.png')} // Local image
  style={styles.iconImage}
/>
              </View>
              <Text style={styles.welcomeText}>Welcome to</Text>
              <Text style={styles.brandTitle}>Soothe Dairy Farm</Text>
              
              <View style={styles.imageContainer}>
                <Image 
                    source={{ uri: SIDE_IMAGE }} 
                    style={styles.sideProductsImage} 
                    resizeMode="contain"
                />
              </View>
            </View>
          )}

          {/* RIGHT SECTION: FORM */}
          <View style={styles.formSection}>
            <Text style={styles.formHeader}>     Fill the Details to Sign up</Text>

            {/* CUSTOM CITY PICKER (mimics dark image theme) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Select city</Text>
              <TouchableOpacity 
                style={styles.pickerSubstitute} 
                onPress={() => setIsCityExpanded(!isCityExpanded)}
              >
                <Text style={styles.pickerText}>{selectedCity}</Text>
                <Text style={styles.arrow}>▼</Text>
              </TouchableOpacity>
              
              {isCityExpanded && (
                <View style={styles.darkDropdown}>
                    {cities.map((city) => (
                        <TouchableOpacity 
                            key={city} 
                            style={styles.darkOption}
                            onPress={() => {
                                setSelectedCity(city);
                                setIsCityExpanded(false);
                            }}
                        >
                            <Text style={styles.darkOptionText}>
                                {city === selectedCity ? `✓ ${city}` : city}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
              )}
            </View>

            {[
              { label: 'First Name', placeholder: 'Enter First Name' },
              { label: 'Last Name', placeholder: 'Enter Last Name' },
              { label: 'Email ID', placeholder: 'Enter Email address' },
              { label: 'Phone No', placeholder: 'Enter Phone No', keyboard: 'phone-pad' }
            ].map((item, index) => (
              <View key={index} style={styles.inputGroup}>
                <Text style={styles.label}>{item.label}</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder={item.placeholder} 
                  placeholderTextColor="#C4C4C4" 
                  keyboardType={item.keyboard || 'default'}
                />
              </View>
            ))}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrapper}>
                <TextInput 
                  style={styles.flexInput} 
                  placeholder="Enter Password" 
                  placeholderTextColor="#C4C4C4" 
                  secureTextEntry={!showPassword} 
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Image 
                    source={{ uri: showPassword ? NORMAL_EYE : HIDE_EYE }} 
                    style={styles.eyeIcon} 
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.passwordWrapper}>
                <TextInput 
                  style={styles.flexInput} 
                  placeholder="Confirm Password" 
                  placeholderTextColor="#C4C4C4" 
                  secureTextEntry={!showConfirmPassword} 
                />
                <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                  <Image 
                    source={{ uri: showConfirmPassword ? NORMAL_EYE : HIDE_EYE }} 
                    style={styles.eyeIcon} 
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Referral code</Text>
              <TextInput style={styles.input} placeholder="Enter Referral Code" placeholderTextColor="#C4C4C4" />
            </View>

            <View style={styles.termsRow}>
              <TouchableOpacity 
                style={[styles.checkbox, termsAccepted && styles.checkboxActive]} 
                onPress={() => setTermsAccepted(!termsAccepted)}
              >
                {termsAccepted && <Text style={styles.checkMark}>✓</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={handleTermsAndConditions}>
                <Text style={styles.termsText}>Terms & Conditions</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.signUpBtn}>
              <Text style={styles.signUpBtnText}>SIGN UP</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={handleSignIn}>
              <Text style={styles.footerText}>
                Already have an account? <Text style={styles.signInText}>sign in</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#fdfdfd' },
  scrollContent: { paddingBottom: 40, alignItems: 'center' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 30,
    // REQUESTED DIMENSIONS
    height: 953, 
    width: 804,
    marginTop: 100, // Gap between header and card
    overflow: 'hidden',
    borderWidth: 1,
   
  },
  leftBranding: {
    width: '50%', // Narrower to fit the 402px card width
    backgroundColor: '#00265F',
    padding: 20,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'absolute',
    bottom: -20,
    left: -10,
    width: '110%',
    height: 250,
  },
  sideProductsImage: { width: '100%', height: '100%' },
  iconCircle: {
    width: 45, height: 45, borderRadius: 16, backgroundColor: '#e1dfca',
    justifyContent: 'center', alignItems: 'center', marginBottom: 15
  },
  iconText: { fontSize: 18, color: '#fff' },
 iconImage: { width: 40, height: 40 },
  welcomeText: { color: '#fff', fontSize: 30, fontWeight: '400' },
  brandTitle: { color: '#fff', fontSize: 30, fontWeight: '400' },

  formSection: { 
    flex: 1, 
    paddingHorizontal: 20, 
    paddingVertical: 30, 
    alignItems: 'center' 
  },
  formHeader: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: '#000', 
    marginBottom: 20, 
    alignSelf: 'flex-start' 
  },
  inputGroup: { marginBottom: 12, width: 309, zIndex: 1 },
  label: { fontSize: 14, color: '#000000', marginBottom: 5, fontWeight: '500' },
  
  // REQUESTED INPUT DIMENSIONS
  input: {
    height: 47,
    width: 309.3,
    borderWidth: 1, 
    borderColor: '#D1D1D1', 
    borderRadius: 8,
    paddingHorizontal: 12, 
    fontSize: 14, 
    color: '#000'
  },
  passwordWrapper: {
    flexDirection: 'row', 
    alignItems: 'center',
    height: 47,
    width: 309.3,
    borderWidth: 1, 
    borderColor: '#D1D1D1', 
    borderRadius: 8, 
    paddingHorizontal: 12
  },
  flexInput: { flex: 1, height: '100%', fontSize: 14 },
  eyeIcon: { width: 20, height: 20, opacity: 0.6 },
  
  pickerSubstitute: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    height: 47,
    width: 309.3,
    borderWidth: 1, 
    borderColor: '#D1D1D1', 
    borderRadius: 8, 
    paddingHorizontal: 12
  },
  // DARK DROPDOWN STYLE (Matches image 25cad9)
  darkDropdown: {
    backgroundColor: '#333333',
    borderRadius: 8,
    marginTop: 5,
    width: 309.3,
    position: 'absolute',
    top: 70,
    zIndex: 100,
    paddingVertical: 5,
   
  },
  darkOption: { padding: 12 },
  darkOptionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },

  termsRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    width: 309.3, 
    marginVertical: 10 
  },
  checkbox: { 
    width: 18, height: 18, borderWidth: 1, borderColor: '#333', 
    marginRight: 10, borderRadius: 4, justifyContent: 'center', alignItems: 'center' 
  },
  checkboxActive: { backgroundColor: '#00265F', borderColor: '#00265F' },
  checkMark: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  termsText: { 
    fontSize: 14, 
    fontWeight: '700', 
    textDecorationLine: 'underline', 
    color: '#00265F' 
  },
  signUpBtn: { 
    backgroundColor: '#00265F', 
    borderRadius: 10, 
    width: 309.3, 
    height: 47, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 10 
  },
  signUpBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginLink: { marginTop: 15 },
  footerText: { fontSize: 14, color: '#666' },
  signInText: { color: '#00265F', fontWeight: '700', textDecorationLine: 'underline' }
});