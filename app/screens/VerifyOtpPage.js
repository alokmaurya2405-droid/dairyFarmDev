import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
  Modal,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

const BEIGE_LIGHT = "#F1F0E2";
const NAVY = "#02225D";

export default function VerifyOtpPage() {
  const { width: windowWidth } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const [showErrorModal, setShowErrorModal] = useState(false); // Modal state
  
  // ADDED: Validation states
  const [otpError, setOtpError] = useState("");
  const [isOtpTouched, setIsOtpTouched] = useState(false);
  
  const router = useRouter();
  const { email } = useLocalSearchParams();

  const isLargeDevice = windowWidth >= 768; 
  const isMobile = windowWidth < 768;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // ADDED: OTP validation function
  const validateOtp = (otpValue) => {
    if (!otpValue.trim()) {
      return "OTP is required";
    }
    if (!/^\d+$/.test(otpValue)) {
      return "OTP must contain only numbers";
    }
    if (otpValue.length < 4) {
      return "OTP must be at least 4 digits";
    }
    if (otpValue.length > 8) {
      return "OTP cannot exceed 8 digits";
    }
    return "";
  };

  // ADDED: Real-time OTP validation handler
  const handleOtpChange = (text) => {
    // Allow only numeric input
    const numericValue = text.replace(/[^0-9]/g, '');
    setOtp(numericValue);
    if (isOtpTouched) {
      setOtpError(validateOtp(numericValue));
    }
  };

  // ADDED: OTP blur handler
  const handleOtpBlur = () => {
    setIsOtpTouched(true);
    setOtpError(validateOtp(otp));
  };

  // ADDED: Form validation function
  const validateForm = () => {
    setIsOtpTouched(true);
    const validationError = validateOtp(otp);
    setOtpError(validationError);
    
    if (validationError) {
      // Show error in the input field, don't open modal for validation errors
      return false;
    }
    return true;
  };

  const handleVerifyOtp = async () => {
    // ADDED: Validate form before API call
    if (!validateForm()) {
      // Don't proceed if validation fails
      return;
    }
    
    // Original validation (kept intact)
    if (!otp) return;

    setIsVerifying(true);

    try {
      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/account.forgotVerify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          otp: otp
        }),
      });

      const result = await response.json();

      if (result.success === 1) {
        // SUCCESS: Redirect to change password path
        router.push({
          pathname: "/screens/ResetPasswordPage", 
          params: { token: result.data.token, email: email }
        });
      } else {
        // FAILURE: Show custom error modal from screenshot
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error(error);
      setShowErrorModal(true);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SootheHeader />
      <LogoLoader visible={loading || isVerifying} message={isVerifying ? "Verifying..." : "loading..."} />

      {/* --- ERROR MODAL (Matches Screenshot) --- */}
      <Modal
        transparent={true}
        visible={showErrorModal}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>OTP is wrong</Text>
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => setShowErrorModal(false)}
            >
              <Text style={styles.modalButtonText}>OK, GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {!loading && (
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={[styles.mainCard, {
            width: windowWidth >= 917.5 ? 917.5 : "94%",
            height: isLargeDevice ? 500 : "auto",
            flexDirection: isLargeDevice ? "row" : "column",
            marginTop: isMobile ? 40 : 80,
          }]}>
            
            {/* LEFT SIDE */}
            <View style={[styles.leftSide, { width: isLargeDevice ? "50%" : "100%", minHeight: isMobile ? 140 : "100%" }]}>
              <View style={[styles.leftOverlay, isMobile && { padding: 25 }]}>
                <View style={styles.iconCircle}>
                  <Image source={require('../../assets/images/personadd.png')} style={styles.userIcon} />
                </View>
                <Text style={[styles.contactTitle, isMobile && { fontSize: 28 }]}>
                  Verify Your{"\n"}Mobile Number
                </Text>
              </View>
              {!isMobile && (
                <Image source={require("../../assets/images/welcome-card.png")} style={styles.bgImage} resizeMode="contain" />
              )}
            </View>

            {/* RIGHT SIDE */}
            <View style={[styles.rightSide, { width: isLargeDevice ? "50%" : "100%", padding: isMobile ? 25 : 60 }]}>
              <View style={styles.formContainer}>
                <Text style={styles.label}>OTP</Text>
                <TextInput
                  style={[
                    styles.input,
                    // ADDED: Error styling
                    otpError && styles.inputError
                  ]}
                  placeholder="Enter OTP"
                  placeholderTextColor="#C4C4C4"
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={handleOtpChange}
                  onBlur={handleOtpBlur}
                  maxLength={8}
                  editable={!isVerifying}
                />
                {/* ADDED: Error message display */}
                {otpError ? (
                  <Text style={styles.errorText}>{otpError}</Text>
                ) : null}

                <TouchableOpacity 
                  style={[
                    styles.submitBtn, 
                    // ADDED: Disable styling when there's an error
                    otpError && { opacity: 0.5 }
                  ]} 
                  onPress={handleVerifyOtp}
                  disabled={isVerifying || otpError}
                >
                  <Text style={styles.submitText}>VERIFY OTP</Text>
                </TouchableOpacity>

                <View style={styles.backContainer}>
                    <Text style={styles.backText}>Back to </Text>
                    <TouchableOpacity onPress={() => router.push('/screens/LoginScreen')}>
                        <Text style={styles.linkText}>sign in</Text>
                    </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { flexGrow: 1, alignItems: "center", paddingBottom: 40 },
  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#000",
    elevation: 10,
  },
  leftSide: { backgroundColor: NAVY, position: "relative" },
  bgImage: { width: "100%", height: "60%", position: "absolute", bottom: -5, alignSelf: "center" },
  leftOverlay: { padding: 40, zIndex: 2 },
  iconCircle: { width: 50, height: 50, borderRadius: 15, backgroundColor: BEIGE_LIGHT, justifyContent: "center", alignItems: "center", marginBottom: 20 },
  userIcon: { width: 32, height: 32, tintColor: NAVY },
  contactTitle: { fontSize: 34, fontWeight: "800", color: "#fff", lineHeight: 40 },
  rightSide: { backgroundColor: '#fff', justifyContent: "center" },
  formContainer: { width: "100%" },
  label: { fontSize: 16, color: "#000", marginBottom: 10, fontWeight: "500" },
  input: { width: '100%', height: 55, borderWidth: 1, borderColor: "#D1D1D1", borderRadius: 10, paddingHorizontal: 15, marginBottom: 30 },
  // ADDED: Input error styling
  inputError: {
    borderColor: "#ff0000",
    borderWidth: 1.5,
  },
  // ADDED: Error text styling
  errorText: {
    color: "#ff0000",
    fontSize: 14,
    marginTop: -25,
    marginBottom: 15,
    marginLeft: 5,
  },
  submitBtn: { width: '100%', height: 55, backgroundColor: NAVY, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  backContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  backText: { fontSize: 15, color: '#666' },
  linkText: { fontSize: 15, color: NAVY, fontWeight: '700', textDecorationLine: 'underline' },
  
  // --- MODAL STYLES (From Screenshot) ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    maxWidth: 400,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
  },
  modalText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: NAVY,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});