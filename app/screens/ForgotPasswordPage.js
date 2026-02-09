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
} from "react-native";
import { useRouter } from "expo-router";

import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

const BEIGE_LIGHT = "#F1F0E2";

export default function ForgotPasswordPage() {
  const { width: windowWidth } = useWindowDimensions();
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  // State for form and API
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // ADDED: Validation states (added without removing existing code)
  const [emailError, setEmailError] = useState("");
  const [isEmailTouched, setIsEmailTouched] = useState(false);

  const isLargeDevice = windowWidth >= 768; 
  const isMobile = windowWidth < 768;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // ADDED: Email validation function
  const validateEmail = (emailValue) => {
    if (!emailValue.trim()) {
      return "Email address is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailValue)) {
      return "Please enter a valid email address";
    }
    return "";
  };

  // ADDED: Real-time email validation handler
  const handleEmailChange = (text) => {
    setEmail(text);
    if (isEmailTouched) {
      setEmailError(validateEmail(text));
    }
  };

  // ADDED: Email blur handler
  const handleEmailBlur = () => {
    setIsEmailTouched(true);
    setEmailError(validateEmail(email));
  };

  // ADDED: Form validation function
  const validateForm = () => {
    setIsEmailTouched(true);
    const validationError = validateEmail(email);
    setEmailError(validationError);
    
    if (validationError) {
      Alert.alert("Validation Error", validationError);
      return false;
    }
    return true;
  };

  // API Implementation
  const handleSendOtp = async () => {
    // ADDED: Validate form before API call
    if (!validateForm()) return;
    
    // Original validation (kept intact)
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/account.forgottPassword", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const result = await response.json();

      if (result.success === 1) {
        // Navigate to VerifyOtpPage and pass the data (OTP, Email, etc.)
        router.push({
          pathname: "/screens/VerifyOtpPage",
          params: { 
            email: email,
            otp: result.data.otp, // Pass the OTP received from API
            telephone: result.data.telephone 
          }
        });
      } else {
        Alert.alert("Error", result.error?.[0] || "Failed to send OTP");
      }
    } catch (error) {
      console.error("API Error:", error);
      Alert.alert("Error", "Network error. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SootheHeader />

      <LogoLoader visible={loading || isSubmitting} message={isSubmitting ? "Sending OTP..." : "loading..."} />

      {!loading && (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.mainCard,
              {
                width: windowWidth >= 917.5 ? 917.5 : "94%",
                height: isLargeDevice ? 500 : "auto",
                flexDirection: isLargeDevice ? "row" : "column",
                marginTop: isMobile ? 40 : 80,
              },
            ]}
          >
            {/* LEFT SIDE - Branding */}
            <View
              style={[
                styles.leftSide,
                {
                  width: isLargeDevice ? "50%" : "100%",
                  minHeight: isMobile ? 140 : "100%", 
                },
              ]}
            >
              <View style={[styles.leftOverlay, isMobile && { padding: 25 }]}>
                <View style={styles.iconCircle}>
                  <Image 
                    source={require('../../assets/images/personadd.png')} 
                    style={styles.userIcon}
                  />
                </View>
                <Text style={[styles.contactTitle, isMobile && { fontSize: 28 }]}>
                  Forgot{"\n"}Password
                </Text>
              </View>

              {!isMobile && (
                <Image
                  source={require("../../assets/images/welcome-card.png")}
                  style={styles.bgImage}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* RIGHT SIDE - Form */}
            <View
              style={[
                styles.rightSide,
                {
                  width: isLargeDevice ? "50%" : "100%",
                  padding: isMobile ? 25 : windowWidth < 900 ? 35 : 60,
                },
              ]}
            >
              <View style={styles.formContainer}>
                <Text style={styles.mainHeading}>
                    Fill the Details to Forgot password
                </Text>

                <Text style={styles.label}>Email ID</Text>
                <TextInput
                  style={[
                    styles.input,
                    // ADDED: Error styling
                    emailError && styles.inputError
                  ]}
                  placeholder="Enter Email address"
                  placeholderTextColor="#C4C4C4"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={handleEmailChange}
                  onBlur={handleEmailBlur}
                  editable={!isSubmitting}
                />
                {/* ADDED: Error message display */}
                {emailError ? (
                  <Text style={styles.errorText}>{emailError}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    styles.submitBtn, 
                    isSubmitting && { opacity: 0.7 },
                    // ADDED: Disable styling when there's an error
                    emailError && { opacity: 0.5 }
                  ]}
                  activeOpacity={0.8}
                  onPress={handleSendOtp}
                  disabled={isSubmitting || emailError}
                >
                  <Text style={styles.submitText}>
                    {isSubmitting ? "PLEASE WAIT..." : "SEND OTP"}
                  </Text>
                </TouchableOpacity>
                
                <View style={styles.backContainer}>
                    <Text style={styles.backText}>Back to </Text>
                    <TouchableOpacity onPress={() => router.back()}>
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
  screen: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: "center",
    paddingBottom: 40,
  },
  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#000",
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  leftSide: {
    backgroundColor: "#02225D",
    position: "relative",
  },
  bgImage: {
    width: "100%",
    height: "60%",
    position: "absolute",
    bottom: -5,
    alignSelf: "center",
  },
  leftOverlay: {
    padding: 40,
    zIndex: 2,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: BEIGE_LIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  userIcon: {
    width: 32,
    height: 32,
    tintColor: '#02225D'
  },
  contactTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 42,
  },
  rightSide: {
    backgroundColor: '#fff',
    justifyContent: "center",
  },
  formContainer: {
    width: "100%",
  },
  mainHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#000',
    marginBottom: 35,
  },
  label: {
    fontSize: 16,
    color: "#000",
    marginBottom: 10,
    fontWeight: "500",
  },
  input: {
    width: '100%',
    height: 55,
    borderWidth: 1,
    borderColor: "#a5a5a5ff",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 10, // Reduced from 30 to make space for error message
    fontSize: 15,
    color: '#000',
  },
  // ADDED: Input error styling
  inputError: {
    borderColor: "#ff0000",
    borderWidth: 1.5,
  },
  // ADDED: Error text styling (positioned correctly)
  errorText: {
    color: "#ff0000",
    fontSize: 14,
    marginBottom: 20,
    marginTop: -5,
  },
  submitBtn: {
    width: '100%',
    height: 55,
    backgroundColor: "#02225D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  submitBtnDisabled: {
    opacity: 0.7, // Visual feedback when submitting
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  backContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  backText: {
    fontSize: 15,
    color: '#666',
  },
  linkText: {
    fontSize: 15,
    color: '#02225D',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});