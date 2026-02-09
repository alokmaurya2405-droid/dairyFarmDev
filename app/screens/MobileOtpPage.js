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
  Alert,
  Modal, // ADDED
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../../context/AuthContext"; 

import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

export default function VerifyOtpPage() {
  const { width: windowWidth } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // ADDED: Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState(""); // "success" or "error"

  const isLargeDevice = windowWidth >= 768;
  const isMobile = windowWidth < 768;

  // ADDED: Validation function
  const validateOtpInput = () => {
    if (!otp.trim()) {
      return "Please enter the OTP";
    }
    
    // Check if contains only digits
    if (!/^\d+$/.test(otp)) {
      return "OTP should contain only digits";
    }
    
    // Check if exactly 6 digits (or 4-6 depending on requirement)
    if (otp.length < 4) {
      return "OTP must be at least 4 digits";
    }
    
    if (otp.length > 6) {
      return "OTP should not exceed 6 digits";
    }
    
    return ""; // No error
  };

  // ADDED: Show modal function
  const showModal = (title, message, type = "success") => {
    setModalTitle(title);
    setModalMessage(message);
    setModalType(type);
    setModalVisible(true);
  };

  useEffect(() => {
    fetchStoredPhone();
  }, []);

  // Fetch phone from storage (don't send OTP again, it was already sent)
  const fetchStoredPhone = async () => {
    try {
      const storedPhone = await AsyncStorage.getItem("temp_phone");
      if (storedPhone) {
        setPhone(storedPhone);
        setLoading(false); // ✅ Just load phone, don't send OTP again
      } else {
        setLoading(false);
        // ADDED: Using modal instead of Alert
        showModal("Error", "No phone number found. Please go back.", "error");
      }
    } catch (e) {
      console.error("Error fetching phone:", e);
      setLoading(false);
    }
  };

  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf("{");
      if (jsonStart === -1) return null;
      return JSON.parse(text.substring(jsonStart));
    } catch (e) {
      console.error("JSON Parse Error:", e);
      return null;
    }
  };

  // Only called when user clicks "Resend OTP"
  const handleSendOtp = async (targetPhone) => {
    const phoneToUse = targetPhone || phone;
    if (!phoneToUse) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/sendotp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phone: String(phoneToUse),
          is_guest_checkout: "0" 
        }),
      });

      const result = parseSafeJson(await response.text());
      if (result && result.success === 1) {
        // ADDED: Using modal instead of Alert
        showModal("Success", "OTP sent successfully!");
        console.log("✅ OTP Resent to:", phoneToUse);
      } else {
        // ADDED: Using modal instead of Alert
        showModal("Error", result?.error || "Failed to send OTP", "error");
      }
    } catch (error) {
      console.error("Network error:", error);
      // ADDED: Using modal instead of Alert
      showModal("Network Error", "Network issue. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    // ADDED: Validation before API call
    const validationError = validateOtpInput();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    
    try {
      const payload = { 
        phone: String(phone), 
        otp: otp 
      };
      
      console.log("📤 Verifying OTP with payload:", payload);

      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/otp_verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = parseSafeJson(await response.text());
      
      console.log("📥 OTP Verify Response:", result);

      if (result && result.success === 1) {
        // Delete temp phone on success
        await AsyncStorage.removeItem("temp_phone");
        
        // Login user
        await login(result);
        
        // ADDED: Show success modal before navigation
       
        
        // Navigate to home after modal is shown
        setTimeout(() => {
          router.replace("/"); 
        }, 2000);
      } else {
        setErrorMsg(result?.error || "Invalid OTP. Please try again.");
        // ADDED: Show error modal for invalid OTP
        if (result?.error) {
          showModal("Error", result.error, "error");
        }
      }
    } catch (error) {
      console.error("Verify OTP Error:", error);
      // ADDED: Using modal instead of Alert
      showModal("Network Error", "Network error. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SootheHeader />
      <LogoLoader visible={loading || isSubmitting} message={isSubmitting ? "Verifying..." : "Loading..."} />

      {/* ADDED: Modal Component */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={[
                styles.modalIconContainer,
                modalType === "success" ? styles.successIcon : styles.errorIcon
              ]}>
                
              </View>
              
              <Text style={styles.modalTitle}>{modalTitle}</Text>
              <Text style={styles.modalMessage}>{modalMessage}</Text>
              
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  modalType === "success" ? styles.successButton : styles.errorButton
                ]}
                onPress={() => {
                  setModalVisible(false);
                  // If it's the success modal for verification, don't navigate here
                  // Navigation is handled in the setTimeout in handleVerifyOtp
                }}
              >
                <Text style={styles.modalButtonText}>
                  {modalType === "success" ? "OK" : "TRY AGAIN"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {!loading && (
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={[styles.mainCard, {
                width: windowWidth >= 917.5 ? 917.5 : "94%",
                height: isLargeDevice ? 520 : "auto",
                flexDirection: isLargeDevice ? "row" : "column",
                marginTop: isMobile ? 40 : 80,
          }]}>
            
            <View style={[styles.leftSide, { width: isLargeDevice ? "45%" : "100%", minHeight: isMobile ? 180 : "100%" }]}>
              <View style={[styles.leftOverlay, isMobile && { padding: 25 }]}>
                <View style={styles.iconCircle}>
                  <Image source={require("../../assets/images/personadd.png")} style={styles.userIcon} />
                </View>
                <Text style={styles.contactTitle}>Verify Your{"\n"}Mobile Number</Text>
              </View>
              {!isMobile && <Image source={require("../../assets/images/welcome-card.png")} style={styles.bgImage} resizeMode="contain" />}
            </View>

            <View style={[styles.rightSide, { width: isLargeDevice ? "55%" : "100%", padding: isMobile ? 25 : 50 }]}>
              <View style={styles.formContainer}>
                
                <Text style={styles.label}>OTP</Text>
                <TextInput
                  style={[styles.input, errorMsg ? styles.inputError : null]}
                  placeholder="Enter 4-6 digit OTP"
                  placeholderTextColor="#C4C4C4"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={(t) => { 
                    setOtp(t.replace(/[^0-9]/g, '')); // Only allow numbers
                    setErrorMsg(""); 
                  }}
                  editable={!isSubmitting}
                />
                
                

                {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

                <TouchableOpacity 
                  style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]} 
                  onPress={handleVerifyOtp}
                  disabled={isSubmitting}
                >
                  <Text style={styles.submitText}>VERIFY OTP</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => handleSendOtp(phone)} 
                  style={{ marginTop: 20, alignSelf: 'center' }}
                  disabled={isSubmitting}
                >
                  <Text style={{ color: '#02225D', fontWeight: '600', textDecorationLine: 'underline' }}>
                    Resend OTP
                  </Text>
                </TouchableOpacity>

                <View style={styles.backContainer}>
                  <Text style={styles.backText}>Wrong Number? </Text>
                  <TouchableOpacity onPress={() => router.back()}>
                    <Text style={styles.linkText}>Go back</Text>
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
  mainCard: { backgroundColor: "#fff", borderRadius: 30, overflow: "hidden", borderWidth: 1, borderColor: "#000" },
  leftSide: { backgroundColor: "#02225D", position: "relative" },
  bgImage: { width: "100%", height: "60%", position: "absolute", bottom: 0 },
  leftOverlay: { padding: 40, zIndex: 2 },
  iconCircle: { width: 50, height: 50, borderRadius: 15, backgroundColor: "#fff", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  userIcon: { width: 32, height: 32, tintColor: "#02225D" },
  contactTitle: { fontSize: 32, fontWeight: "700", color: "#fff", lineHeight: 40 }, 
  rightSide: { backgroundColor: "#fff", justifyContent: "center" },
  formContainer: { width: "100%" },
  label: { fontSize: 16, color: "#000", marginBottom: 8, fontWeight: "600" },
  input: { width: "100%", height: 50, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 15, marginBottom: 10, fontSize: 16, color: "#000" },
  inputError: { borderColor: "#ff0000", borderWidth: 1.5 }, // Changed from #000000ff to #ff0000
  errorText: { color: "#ff0000", fontSize: 13, marginBottom: 15, fontWeight: "500" },
  submitBtn: { width: "100%", height: 55, backgroundColor: "#02225D", borderRadius: 10, justifyContent: "center", alignItems: "center" },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  backContainer: { flexDirection: "row", justifyContent: "center", marginTop: 30 },
  backText: { fontSize: 14, color: "#666" },
  linkText: { fontSize: 14, color: "#02225D", fontWeight: "600", textDecorationLine: "underline" },
  
  // ADDED: Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalContent: {
    padding: 30,
    alignItems: "center",
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  successIcon: {
    backgroundColor: "#E8F5E9",
  },
  errorIcon: {
    backgroundColor: "#FFEBEE",
  },
  modalIcon: {
    width: 40,
    height: 40,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#02225D",
    marginBottom: 10,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 25,
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    minWidth: 120,
  },
  successButton: {
    backgroundColor: "#02225D",
  },
  errorButton: {
    backgroundColor: "#ff0000",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
});