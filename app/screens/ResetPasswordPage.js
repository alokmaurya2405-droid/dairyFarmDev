import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import SootheHeader from "../components/SootheHeader";

const BEIGE_LIGHT = "#F1F0E2";

function ResetPasswordContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { token, email } = useLocalSearchParams();

  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successModal, setSuccessModal] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const [passwords, setPasswords] = useState({
    new: "",
    confirm: "",
  });

  const [errors, setErrors] = useState({});
  const isMobile = width < 768;

  useEffect(() => {
    if (!token || !email) {
      Alert.alert("Access Denied", "Please verify your OTP first.", [
        { text: "OK", onPress: () => router.replace("/screens/ForgotPasswordPage") }
      ]);
    } else {
      setIsAuthorized(true);
    }
  }, [token, email]);

  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf("{");
      if (jsonStart !== -1) return JSON.parse(text.substring(jsonStart));
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  };

  const validate = () => {
    let valid = true;
    let newErrors = {};

    if (!passwords.new) {
      newErrors.new = "Enter new password";
      valid = false;
    } else if (passwords.new.length < 6) {
      newErrors.new = "Password must be at least 6 characters";
      valid = false;
    }
    if (passwords.new !== passwords.confirm) {
      newErrors.confirm = "Passwords do not match";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      // Updated payload keys and URL based on your live API request
      const payload = {
        email: email,
        token: token,
        password: passwords.new, // Changed from new_password to password
      };

      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/account.ChangePassword",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      const text = await response.text();
      const result = parseSafeJson(text);

      // Checking for success: 1 based on your preview
      if (result && result.success === 1) {
        setSuccessModal(true);
      } else {
        Alert.alert("Error", result?.data?.msg || "Failed to reset password.");
      }
    } catch (error) {
      Alert.alert("Error", "Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordField = (label, value, key, show, setShow) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, errors[key] && { borderColor: "#ff0000" }]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(text) => {
            setPasswords({ ...passwords, [key]: text });
            if (errors[key]) setErrors({ ...errors, [key]: null });
          }}
          placeholder={`Enter ${label}`}
          placeholderTextColor="#9CA3AF"
          secureTextEntry={!show}
          autoCapitalize="none"
        />
        <TouchableOpacity onPress={() => setShow(!show)} style={styles.eyeBtn}>
          <Image
            source={show ? require("../../assets/images/unhide.png") : require("../../assets/images/hide.png")}
            style={[styles.eyeIcon, isMobile && { width: 24, height: 24, transform: [{ translateX: -12 }] }]}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
      {errors[key] && <Text style={styles.errorText}>{errors[key]}</Text>}
    </View>
  );

  if (!isAuthorized) return null;

  return (
    <SafeAreaView style={styles.container}>
      <SootheHeader />

      <Modal visible={successModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>Password Changed Successfully</Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setSuccessModal(false);
                router.replace("/screens/LoginScreen");
              }}
            >
              <Text style={styles.modalButtonText}>OK, GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
          <View style={[styles.card, isMobile ? styles.cardMobile : styles.cardDesktop]}>
            <View style={[styles.bluePanel, isMobile ? styles.bluePanelMobile : styles.bluePanelDesktop]}>
              <View style={styles.headerIconBox}>
                <View style={styles.iconCircle}>
                  <Image source={require("../../assets/images/personadd.png")} style={styles.userIcon} />
                </View>
                <Text style={styles.panelTitle}>Reset{"\n"}Password</Text>
              </View>
              {!isMobile && (
                <View style={styles.imageContainer}>
                  <Image source={require("../../assets/images/welcome-card.png")} style={styles.welcomeImage} resizeMode="contain" />
                </View>
              )}
            </View>

            <View style={[styles.formPanel, isMobile ? styles.formMobile : styles.formDesktop]}>
              <Text style={[styles.label, {color: '#000000ff', marginBottom: 20, fontSize: 24, fontWeight: '700'}]}>
                Create a new password
               
              </Text>
              
              {renderPasswordField("New Password", passwords.new, "new", showNew, setShowNew)}
              {renderPasswordField("Confirm Password", passwords.confirm, "confirm", showConfirm, setShowConfirm)}

              <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.updateBtnText}>RESET PASSWORD</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function ResetPasswordPage() {
  return <ResetPasswordContent />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  scrollContainer: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" },
  modalContent: { width: 320, backgroundColor: "#FFF", borderRadius: 12, paddingVertical: 30, paddingHorizontal: 20, alignItems: "center" },
  modalText: { fontSize: 18, fontWeight: "600", textAlign: "center", marginBottom: 25, color: "#333" },
  modalButton: { backgroundColor: "#02225D", paddingVertical: 10, paddingHorizontal: 25, borderRadius: 6 },
  modalButtonText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
  card: { backgroundColor: "#FFF", borderRadius: 35, overflow: "hidden", borderWidth: 1, borderColor: "#000", elevation: 3 },
  cardDesktop: { flexDirection: "row", width: "95%", maxWidth: 900, height: 550 },
  cardMobile: { width: "100%", maxWidth: 400 },
  bluePanel: { backgroundColor: "#02225D", padding: 25 },
  bluePanelDesktop: { flex: 1, justifyContent: "space-between" },
  bluePanelMobile: { width: "100%", height: 180, justifyContent: "center" },
  headerIconBox: { alignItems: "flex-start" },
  iconCircle: { width: 60, height: 60, borderRadius: 15, backgroundColor: BEIGE_LIGHT, justifyContent: "center", alignItems: "center", marginBottom: 15 },
  userIcon: { width: 35, height: 35, tintColor: "#02225D" },
  panelTitle: { color: "#FFF", fontSize: 32, fontWeight: "700", lineHeight: 36 },
  imageContainer: { width: "100%", height: "50%", alignSelf: "center" },
  welcomeImage: { width: "100%", height: "100%" },
  formPanel: { backgroundColor: "#FFF", justifyContent: "center" },
  formDesktop: { flex: 1.2, paddingHorizontal: 50 },
  formMobile: { padding: 25, paddingBottom: 40 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: "500", marginBottom: 8, color: "#000" },
  inputWrapper: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#838383", borderRadius: 10, paddingHorizontal: 15, backgroundColor: "#FFF" },
  input: { flex: 1, height: 50, fontSize: 16,outlineStyle: "none" },
  eyeBtn: { padding: 5 },
  eyeIcon: { width: 32, height: 32, tintColor: "#838383" },
  updateBtn: { backgroundColor: "#02225D", height: 55, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 15 },
  updateBtnText: { color: "#FFF", fontWeight: "700", fontSize: 16 },
  errorText: { color: "#ff0000ff", fontSize: 12, marginTop: 4, fontWeight: "500" },
});