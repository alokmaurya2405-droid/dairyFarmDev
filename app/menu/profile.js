import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
  Alert,
  ActivityIndicator
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";
import SootheHeader from "../components/SootheHeader";

function ProfileContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { width: windowWidth } = useWindowDimensions();

  // Breakpoints
  const isSmall = windowWidth < 768; // Mobile: Single column
  const isMedium = windowWidth >= 768 && windowWidth < 1024; // Tablet: 2 columns
  const isLarge = windowWidth >= 1024; // Desktop: 2 columns (wider)

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstname || "",
    lastName: user?.lastname || "",
    email: user?.email || "",
    phone: user?.telephone || "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstname || "", 
        lastName: user.lastname || "",   
        email: user.email || "",
        phone: user.telephone || "",     
      });
    }
  }, [user]);

  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf('{');
      if (jsonStart !== -1) return JSON.parse(text.substring(jsonStart));
      return JSON.parse(text);
    } catch (e) {
      console.error('JSON Parse Error:', e);
      return null;
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = {
        email: formData.email,
        firstname: formData.firstName,
        lastname: formData.lastName,
        telephone: formData.phone,
        customer_id: user?.customer_id || user?.user_id,
      };

      const response = await fetch("https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/account.edit", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const text = await response.text();
      const result = parseSafeJson(text);

      if (result && result.success === 1) {
        Alert.alert("Success", "Profile updated successfully!");
        router.replace("/");
      } else {
        const errorMsg = result?.error?.[0] || "Update failed";
        Alert.alert("Error", errorMsg);
      }
    } catch (error) {
      Alert.alert("Error", "Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (label, value, key, placeholder) => (
    <View style={[
      styles.inputGroup,
      isSmall ? styles.fullWidth : styles.halfWidth,
      isLarge && { maxWidth: 600 } // Prevents inputs from getting comically wide on ultra-wide screens
    ]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => setFormData({ ...formData, [key]: text })}
        placeholder={placeholder}
        placeholderTextColor="#9a9a9a"
        editable={!loading}
        keyboardType={key === "email" ? "email-address" : key === "phone" ? "phone-pad" : "default"}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <SootheHeader />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
          <View style={[
            styles.formWrapper, 
            { marginTop: isSmall ? 30 : 80 } // Pushes form lower as requested
          ]}>
            
            {/* Row 1: First & Last Name */}
            <View style={[styles.row, isSmall && styles.column]}>
              {renderInput("First Name", formData.firstName, "firstName", "Enter first name")}
              {renderInput("Last Name", formData.lastName, "lastName", "Enter last name")}
            </View>

            {/* Row 2: Email & Phone */}
            <View style={[styles.row, isSmall && styles.column, !isSmall && { marginTop: 20 }]}>
              {renderInput("Email ID", formData.email, "email", "Enter email")}
              {renderInput("Phone No", formData.phone, "phone", "Enter phone number")}
            </View>

            {/* Save Button */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.saveButton, loading && { opacity: 0.7 }]}
                onPress={handleSave}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveButtonText}>SAVE CHANGES</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    backgroundColor: "#FFFFFF",
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: "5%",
    alignItems: "center",
    paddingBottom: 50,
  },
  formWrapper: {
    width: "100%",
    maxWidth: 1300, // Limit maximum expansion on large desktops
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 10,
  },
  column: {
    flexDirection: "column",
    alignItems: "center",
  },
  inputGroup: {
    marginBottom: 20,
  },
  fullWidth: {
    width: "100%",
  },
  halfWidth: {
    width: "48%", // This allows 2 inputs per row with a small gap
  },
  label: {
    fontSize: 16,
    fontWeight: "400",
    color: "#000",
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  input: {
    borderWidth: 1,
    borderColor: "#9a9a9a",
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: "#FFF",
    height: 47,
    width: "100%",
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  saveButton: {
    backgroundColor: "#001a4d",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    height: 47,
    width: 180,
  },
  saveButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
});