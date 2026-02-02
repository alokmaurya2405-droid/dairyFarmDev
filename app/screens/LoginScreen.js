import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router"; // Added
import { useState } from "react";
import {
  ActivityIndicator, // Added for loading state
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
import { useAuth } from "../../context/AuthContext"; // Added path to your context
import { loginApi } from "../services/api";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // New loading state
  
  const { login } = useAuth(); // Global auth method
  const router = useRouter(); // Router for navigation
  const { width } = useWindowDimensions();

  const isMobile = width < 768;


const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert("Error", "Please enter email and password");
    return;
  }

  setLoading(true);
  try {
    const res = await loginApi(email, password);
    console.log("FULL RESPONSE:", res);

    // Grab the ID '216' from the data object we saw in your log
    const idFromServer = res?.data?.user_id || res?.user_id;

    if (String(res?.success) === "1" && idFromServer) {
      
      // Save to disk so OrderManagementScreen can read it
      await AsyncStorage.setItem("customer_id", String(idFromServer));
      console.log("✅ SUCCESS! Saved to disk as customer_id:", idFromServer);
      
      login(res); // Update context
      
      // Redirect using the absolute path starting with /
      setTimeout(() => {
        router.replace("/");
      }, 500);

    } else {
      Alert.alert("Failed", res?.message || "Invalid Email or Password");
    }
  } catch (err) {
    console.error("LOGIN CATCH:", err);
    Alert.alert("Error", "Check your internet connection");
  } finally {
    setLoading(false);
  }
};
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.page}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
        <View style={[styles.card, isMobile ? styles.cardMobile : styles.cardDesktop]}>
          
          <View style={[styles.bluePanel, isMobile ? styles.bluePanelMobile : styles.bluePanelDesktop]}>
            <View style={styles.headerContent}>
              <View style={styles.iconCircle}>
                <Text style={styles.userIconText}>👤</Text>
              </View>
              <Text style={styles.welcomeText}>Welcome to{"\n"}Soothe Dairy Farm</Text>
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

          <View style={[styles.right, isMobile ? styles.rightMobile : styles.rightDesktop]}>
            <Text style={styles.heading}>Fill the Details to Sign in</Text>

            <Text style={styles.label}>Email ID</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Email address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              editable={!loading} // Disable during loading
            />

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={[styles.input, styles.inputText ,{ flex: 1, borderWidth: 0, paddingLeft: 0 }]}
                placeholder="Enter Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!loading} // Disable during loading
              />
            </View>

            <TouchableOpacity>
              <Text style={styles.forgot}>Forgot Password ?</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.signInBtn, loading && { opacity: 0.7 }]} 
              onPress={handleLogin}
              disabled={loading} // Prevent double clicks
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

            <TouchableOpacity style={styles.otpBtn} disabled={loading}>
              <Text style={styles.signInText}>SIGN IN WITH OTP</Text>
            </TouchableOpacity>

            <Text style={styles.signup}>
              Don’t have an account? <Text style={styles.link}>sign up</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ... Styles remain exactly the same as provided in your snippet

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  scrollContainer: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  
  card: { 
    backgroundColor: "#fff", 
    borderRadius: 30, 
    overflow: "hidden", 
    borderWidth: 1, 
    borderColor: "#CCC" 
  },
  cardDesktop: { flexDirection: "row", width: "95%", maxWidth: 950, height: 620 },
  cardMobile: { width: "100%", maxWidth: 450 },

  // Blue Panel
  bluePanel: { backgroundColor: "#062A63", padding: 35 },
  bluePanelDesktop: { flex: 1, justifyContent: 'space-between' },
  bluePanelMobile: { width: '100%' },

  inputText:{
    borderColor:'#fff'
  },

  headerContent: { alignItems: 'flex-start' },
  iconCircle: { 
    width: 55, 
    height: 55, 
    backgroundColor: "#E6E6DA", 
    borderRadius: 28, 
    justifyContent: "center", 
    alignItems: "center", 
    marginBottom: 20 
  },
  userIconText: { fontSize: 26 },
  welcomeText: { color: "#fff", fontSize: 28, fontWeight: "bold", lineHeight: 36 },

  // Desktop Image at the Bottom
  bottomImageContainer: { 
    width: '120%', 
    height: '50%', 
    alignSelf: 'center', 
    marginBottom: -35 
  },
  welcomeImageDesktop: { width: '100%', height: '100%' },

  // Form
  right: { backgroundColor: "#fff", justifyContent: "center" },
  rightDesktop: { flex: 1.2, paddingHorizontal: 50 },
  rightMobile: { padding: 30 },
  
  heading: { fontSize: 20, fontWeight: "700", marginBottom: 25, color: "#000" },
  label: { fontSize: 14, fontWeight: "600", marginTop: 15, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#DDD", borderRadius: 10, padding: 16, fontSize: 14 },
  
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: "#DDD", 
    borderRadius: 10, 
    paddingHorizontal: 16 
  },
  eyeIcon: { fontSize: 20, color: '#AAA' },

  forgot: { alignSelf: "flex-end", marginVertical: 12, color: "#062A63", fontSize: 13, fontWeight: "600" },
  signInBtn: { backgroundColor: "#062A63", padding: 18, borderRadius: 10, alignItems: "center", marginVertical: 5 },
  otpBtn: { backgroundColor: "#062A63", padding: 18, borderRadius: 10, alignItems: "center" },
  signInText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 15 },
  
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 25 },
  line: { flex: 1, height: 1, backgroundColor: "#EEE" },
  or: { marginHorizontal: 15, fontSize: 14, color: "#999" },
  
  signup: { marginTop: 25, textAlign: "center", fontSize: 14 },
  link: { color: "#062A63", fontWeight: "bold", textDecorationLine: 'underline' },
});