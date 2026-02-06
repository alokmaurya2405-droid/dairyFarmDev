import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { loginApi } from "../services/api";

// Standard Components
import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); 
  
  const { login } = useAuth(); 
  const router = useRouter(); 
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const isVerySmall = width <= 360; // Support for 320px devices

  const HIDE_EYE = "https://dairyfarm.alakmalak.ca/static/media/hide.54b3107d160578572bcc.png"; 
  const NORMAL_EYE = "https://dairyfarm.alakmalak.ca/static/media/plus.956dd5aa572221bccd5c.png";

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await loginApi(email, password);
      const idFromServer = res?.data?.user_id || res?.user_id;

      if (String(res?.success) === "1" && idFromServer) {
        await AsyncStorage.setItem("customer_id", String(idFromServer));
        login(res); 
        setTimeout(() => {
          router.replace("/");
        }, 500);
      } else {
        Alert.alert("Failed", res?.message || "Invalid Email or Password");
      }
    } catch (err) {
      Alert.alert("Error", "Check your internet connection");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <LogoLoader visible={loading} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer} 
          bounces={false} 
          keyboardShouldPersistTaps="handled"
        >
          {/* Header at the top of the scroll */}
          <SootheHeader isHome={false} />

          {/* Centering wrapper specifically for the card */}
          <View style={styles.centeredContentWrapper}>
            <View style={[
              styles.card, 
              isMobile ? styles.cardMobile : styles.cardDesktop,
              isVerySmall && { borderRadius: 15 } // Slightly smaller radius for tiny screens
            ]}>
              
              {/* Left Panel */}
              <View style={[styles.bluePanel, isMobile ? styles.bluePanelMobile : styles.bluePanelDesktop]}>
                <View style={styles.headerContent}>
                  <View style={styles.iconCircle}>
                    <Image
                      source={require("../../assets/images/personadd.png")}
                      style={styles.iconImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={[styles.welcomeText, isVerySmall && { fontSize: 24, lineHeight: 28 }]}>
                    Welcome to{"\n"}Soothe Dairy Farm
                  </Text>
                </View>
                {!isMobile && (
                  <View style={styles.bottomImageContainer}>
                    <Image
                      source={require("../../assets/images/welcome-card.png")}
                      style={styles.welcomeImageDesktop}
                      resizeMode="contain"
                    />
                  </View>
                )}
              </View>

              {/* Right Panel */}
              <View style={[styles.right, isMobile ? styles.rightMobile : styles.rightDesktop]}>
                <View style={[styles.formContainer, isVerySmall && { width: '90%' }]}>
                  <Text style={[styles.heading, isVerySmall && { fontSize: 18, marginBottom: 15 }]}>
                    Fill the Details to Sign in
                  </Text>

                  <Text style={styles.label}>Email ID</Text>
                    <TextInput
                      style={[styles.input, isVerySmall && { width: '100%' }]}
                      placeholder="Enter Email address"
                      placeholderTextColor="#C4C4C4"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={setEmail}
                      editable={!loading}
                    />

                  <Text style={styles.label}>Password</Text>
                  <View style={[styles.inputWrapper, isVerySmall && { width: '100%' }]}>
                    <TextInput
  style={styles.flexInput}
  placeholder="Enter Password"
  placeholderTextColor="#C4C4C4"
  secureTextEntry={!showPassword}
  value={password}
  onChangeText={setPassword}
  editable={!loading}
/>
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <Image 
                        source={{ uri: showPassword ? NORMAL_EYE : HIDE_EYE }} 
                        style={styles.eyeIconImage} 
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity style={{ alignSelf: 'flex-end' }}>
                    <Text style={styles.forgot}>Forgot Password ?</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.signInBtn, loading && { opacity: 0.7 }, isVerySmall && { width: '100%' }]} 
                    onPress={handleLogin}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.signInText}>SIGN IN</Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.or}>or</Text>
                    <View style={styles.line} />
                  </View>

                  <TouchableOpacity 
                    style={[styles.otpBtn, isVerySmall && { width: '100%' }]} 
                    disabled={loading}
                  >
                    <Text style={styles.signInText}>SIGN IN WITH OTP</Text>
                  </TouchableOpacity>

                  <View style={styles.signupContainer}>
                    <Text style={styles.signup}>
                      Don’t have an account?{' '}
                      <Text 
                        style={styles.link} 
                        onPress={() => router.push("../screens/RegisterScreen")}
                      >
                        sign up
                      </Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContainer: { 
    flexGrow: 1, 
    backgroundColor: "#FFFFFF"
  },
  centeredContentWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30, // Space between header/footer and card
    paddingHorizontal: 15,
  },
  card: { 
    backgroundColor: "#fff", 
    borderRadius: 30, 
    overflow: "hidden", 
    borderWidth: 1, 
    borderColor: "#000000",
   
  },
  cardDesktop: { flexDirection: "row", width: "100%", maxWidth: 810, height: 527 },
  cardMobile: { width: "100%", maxWidth: 450, height: 'auto' },

  bluePanel: { backgroundColor: "#02225d", padding: 35 },
  bluePanelDesktop: { flex: 1, justifyContent: 'space-between' },
  bluePanelMobile: { width: '100%', padding: 25 },

  headerContent: { alignItems: 'flex-start' },
  iconCircle: { 
    width: 50, height: 50, 
    backgroundColor: "#E6E6DA", 
    borderRadius: 15, 
    justifyContent: "center", alignItems: "center", 
    marginBottom: 20 
  },
  iconImage: { width: 60, height: 60 },
  welcomeText: { color: "#fff", fontSize: 30, fontWeight: "400", lineHeight: 36 },

  bottomImageContainer: { 
    width: '120%', height: '50%', 
    alignSelf: 'center', marginBottom: -35 
  },
  welcomeImageDesktop: { width: '100%', height: '100%' },

  right: { backgroundColor: "#fff", flex: 1.2, justifyContent: "center", alignItems: 'center' },
  rightDesktop: { paddingHorizontal: 20 },
  rightMobile: { paddingVertical: 40, width: '100%' },
  
  formContainer: {
    width: 312, 
    alignItems: 'center',
  },
  heading: { 
    fontSize: 20, 
    fontWeight: "500", 
    marginBottom: 25, 
    color: "#000", 
    alignSelf: 'flex-start', 
  },
  
  label: { 
    fontSize: 16, 
    fontWeight: "300", 
    marginTop: 15, 
    marginBottom: 8, 
    width: '100%', 
    textAlign: 'left' 
  },
   input: { 
    height: 47, 
    width: 312, 
    borderWidth: 1, 
    borderColor: "#9A9A9A", 
    borderRadius: 10, 
    paddingHorizontal: 16, 
    fontSize: 14,
    outlineStyle: 'none', // Add this for web
    outlineWidth: 0, // Alternative for some platforms
  },
   inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    height: 47, width: 312, 
    borderWidth: 1, borderColor: "#9A9A9A", 
    borderRadius: 10, paddingHorizontal: 16,
    outlineStyle: 'none', // Add this too
  },
  flexInput: { 
    flex: 1, 
    fontSize: 14, 
    height: '100%',
    outlineStyle: 'none', // Add this
  },
  eyeIconImage: { width: 26, height: 26, tintColor: "#666666ff" },

  forgot: { 
    textAlign: "right", 
    marginTop: 12, 
    color: "#02225d", 
    fontSize: 14, fontWeight: "400" 
  },
  signInBtn: { 
    backgroundColor: "#02225d", 
    height: 47, width: 312, 
    borderRadius: 10,   
    justifyContent: "center", alignItems: "center", 
    marginTop: 15 
  },
  otpBtn: { 
    backgroundColor: "#02225d", 
    height: 47, width: 312, 
    borderRadius: 10, 
    justifyContent: "center", alignItems: "center" 
  },
  signInText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 20, width: '100%' },
  line: { flex: 1, height: 1, backgroundColor: "#bdbdbd" }, 
  or: { marginHorizontal: 15, fontSize: 14, color: "#999" },
  
  signupContainer: { marginTop: 25 },
  signup: { textAlign: "center", fontSize: 16, color: "#838383ea" },
  link: { color: "#02225d", fontWeight: "bold", textDecorationLine: 'underline' },
});