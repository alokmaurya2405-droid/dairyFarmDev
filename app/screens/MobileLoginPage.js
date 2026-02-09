import { useState } from "react";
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
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage"; // ✅ Added import
import SootheHeader from "../components/SootheHeader";

const BEIGE_LIGHT = "#F1F0E2";

export default function MobileLoginPage() {
  const { width: windowWidth } = useWindowDimensions();
  const router = useRouter();
  
  const [mobileNumber, setMobileNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLargeDevice = windowWidth >= 768;
  const isMobile = windowWidth < 768;

  // Validation function
  const validateMobileNumber = (number) => {
    if (!number || number.trim() === "") {
      return "Please enter your mobile number";
    }
    
    // Check if contains only digits
    if (!/^\d+$/.test(number)) {
      return "Mobile number should contain only digits";
    }
    
    // Check if exactly 10 digits
    if (number.length !== 10) {
      return "Mobile number must be 10 digits";
    }
    
    // Check if starts with valid digit (typically 6-9 for Indian numbers)
    if (!/^[6-9]/.test(number)) {
      return "Mobile number should start with a valid digit (6-9)";
    }
    
    return ""; // No error
  };

  const handleMobileNumberChange = (text) => {
    // Only allow digits
    const numericText = text.replace(/[^0-9]/g, '');
    setMobileNumber(numericText);
    
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  const handleSendOtp = async () => {
    // Validate mobile number
    const validationError = validateMobileNumber(mobileNumber);
    
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      // API call
      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/sendotp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phone: mobileNumber, 
          is_guest_checkout: "0" 
        }),
      });

      const result = await response.json();

      // If success is 1, save phone and redirect to Verify Otp Page
      if (result.success === 1) {
        // ✅ SAVE PHONE NUMBER TO ASYNCSTORAGE
        await AsyncStorage.setItem("temp_phone", mobileNumber);
        
        router.push({
          pathname: "/screens/MobileOtpPage",
          params: { 
            phone: mobileNumber,
          }
        });
      } else {
        Alert.alert("Error", result.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Send OTP Error:", error);
      Alert.alert("Error", "Network issue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SootheHeader />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.mainCard,
            {
              width: windowWidth >= 917.5 ? 917.5 : "94%",
              height: isLargeDevice ? 520 : "auto",
              flexDirection: isLargeDevice ? "row" : "column",
              marginTop: isMobile ? 40 : 80,
            },
          ]}
        >
          {/* LEFT SIDE */}
          <View style={[styles.leftSide, { width: isLargeDevice ? "46%" : "100%", minHeight: isMobile ? 160 : "100%" }]}>
            <View style={styles.leftOverlay}>
              <View style={styles.iconCircle}>
                <Image source={require('../../assets/images/personadd.png')} style={styles.userIcon} />
              </View>
              <Text style={styles.contactTitle}>
                Welcome to{"\n"}Soothe Dairy Farm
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

          {/* RIGHT SIDE */}
          <View style={[styles.rightSide, { width: isLargeDevice ? "54%" : "100%", padding: isMobile ? 25 : 60 }]}>
            <View style={styles.formContainer}>
              <Text style={styles.mainHeading}>Fill the Details to Sign in</Text>

              <Text style={styles.label}>Mobile Number</Text>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="Enter Mobile Number"
                placeholderTextColor="#C4C4C4"
                keyboardType="number-pad"
                maxLength={10}
                value={mobileNumber}
                onChangeText={handleMobileNumberChange}
                editable={!loading}
              />
              
              {/* Error message display */}
              {error ? (
                <Text style={styles.errorText}>{error}</Text>
              ) : null}

              <TouchableOpacity
                style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
                onPress={handleSendOtp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>SEND OTP</Text>
                )}
              </TouchableOpacity>

              <View style={styles.dividerContainer}>
                <View style={styles.line} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.line} />
              </View>   

              <TouchableOpacity 
                style={styles.secondaryBtn}
                onPress={() => router.push("/screens/LoginScreen")}
              >
                <Text style={styles.btnText}>SIGN IN WITH PASSWORD</Text>
              </TouchableOpacity>

              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>
                  Don't have an account?{" "}
                  <Text style={styles.linkText} onPress={() => router.push("/screens/RegisterScreen")}>
                    sign up
                  </Text>
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { flexGrow: 1, alignItems: "center", paddingBottom: 40 },
  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 35,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#000000ff",
    elevation: 4,
  },
  leftSide: { backgroundColor: "#02225D", position: "relative" },
  bgImage: { width: "100%", height: "65%", position: "absolute", bottom: 0, alignSelf: "center" },
  leftOverlay: { padding: 40, zIndex: 2 },
  iconCircle: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: BEIGE_LIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  userIcon: { width: 28, height: 28, tintColor: '#02225D' },
  contactTitle: { fontSize: 32, fontWeight: "700", color: "#fff", lineHeight: 38 },
  rightSide: { backgroundColor: '#fff', justifyContent: "center" },
  formContainer: { width: "100%" },
  mainHeading: { fontSize: 20, fontWeight: '700', color: '#000', marginBottom: 25 },
  label: { fontSize: 14, color: "#000", marginBottom: 8, fontWeight: "600" },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: "#757575ff",
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 15,
    color: '#000',
    ...Platform.select({ web: { outlineStyle: "none" } }), 
  },
  inputError: {
    borderColor: "#ff0000",
    borderWidth: 1.5,
  },
  errorText: {
    color: "#ff0000",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 5,
    fontWeight: "500",
  },
  primaryBtn: {
    width: '100%',
    height: 52,
    backgroundColor: "#02225D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 30,
  },
  secondaryBtn: {
    width: '100%',
    height: 52,
    backgroundColor: "#02225D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 25 },
  line: { flex: 1, height: 1, backgroundColor: '#E0E0E0' },
  orText: { marginHorizontal: 15, color: '#666', fontSize: 13 },
  signupContainer: { marginTop: 30, alignItems: "center" },
  signupText: { fontSize: 14, color: '#999' },
  linkText: { color: '#02225D', fontWeight: '700' },
});