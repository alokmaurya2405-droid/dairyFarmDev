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
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";
import SootheHeader from "../components/SootheHeader";

function ProfileContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { width: windowWidth } = useWindowDimensions();

  // Breakpoints
  const isLarge = windowWidth >= 1024;
  const isMedium = windowWidth >= 768 && windowWidth < 1024;
  const isSmall = windowWidth < 768;

  const [formData, setFormData] = useState({
    firstName: user?.first_name || "",
    lastName: user?.last_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || "",
        lastName: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  const handleSave = () => {
    const payload = {
      firstname: formData.firstName,
      lastname: formData.lastName,
      email: formData.email,
      telephone: formData.phone,
      customer_id: user?.customer_id || user?.user_id,
    };
    console.log("Sending to API:", payload);
    router.replace("/");
  };

  const renderInput = (label, value, key, placeholder) => (
    <View
      style={[
        styles.inputGroup,
        isLarge
          ? styles.largeInputGroup
          : isMedium
            ? styles.mediumInputGroup
            : styles.fullWidth,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, isLarge && styles.largeInputDims]}
        value={value}
        onChangeText={(text) => setFormData({ ...formData, [key]: text })}
        placeholder={placeholder}
        placeholderTextColor="#9a9a9a"
        keyboardType={
          key === "email"
            ? "email-address"
            : key === "phone"
              ? "phone-pad"
              : "default"
        }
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
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          bounces={false}
        >
          <View style={[styles.formWrapper, isLarge && { maxWidth: 1300 }]}>
            {/* First Row: First Name & Last Name */}
            <View style={[styles.row, isSmall && styles.column]}>
              {renderInput(
                "First Name",
                formData.firstName,
                "firstName",
                "Enter first name",
              )}
              {renderInput(
                "Last Name",
                formData.lastName,
                "lastName",
                "Enter last name",
              )}
            </View>

            {/* Second Row: Email & Phone */}
            <View
              style={[
                styles.row,
                isSmall && styles.column,
                { marginTop: isLarge ? 20 : 0 },
              ]}
            >
              {renderInput("Email ID", formData.email, "email", "Enter email")}
              {renderInput(
                "Phone No",
                formData.phone,
                "phone",
                "Enter phone number",
              )}
            </View>

            {/* Button Row */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.saveButton, isLarge && styles.largeButtonDims]}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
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
    paddingTop: 60,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  formWrapper: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 30, // Space between inputs in a row
  },
  column: {
    flexDirection: "column",
    alignItems: "center",
    gap: 0,
  },
  inputGroup: {
    marginBottom: 20,
  },
  fullWidth: {
    width: "100%",
  },
  mediumInputGroup: {
    width: "45%",
  },
  largeInputGroup: {
    width: 627, // Explicit width for large screens
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  input: {
    borderWidth: 1,
    borderColor: "#9a9a9a",
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16, // Font for text and placeholder
    backgroundColor: "#FFF",
    height: 47,
    width: "100%",
  },
  largeInputDims: {
    width: 627,
    height: 47,
  },
  buttonContainer: {
    alignItems: "center",
    marginTop: 50,
  },
  saveButton: {
    backgroundColor: "#001a4d", // Matched to reference dark blue
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    // Mobile default
    height: 47,
    paddingHorizontal: 30,
  },
  largeButtonDims: {
    width: 165,
    height: 47,
  },
  saveButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14, // Exact font size requested
  },
});

//worked on profile pafe make it same as reference site and connected it to the profile icon . worked on soothe header to make it more responsive for verysmall screens  , small large and medium device worked on registerscreeen page made it completely dynamice so that user can register ,
