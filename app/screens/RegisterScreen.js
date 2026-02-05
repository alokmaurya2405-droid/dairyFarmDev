import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

const API_BASE_URL =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

export default function RegisterScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const router = useRouter();

  // Loading & UI State
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCityExpanded, setIsCityExpanded] = useState(false);
  const [hoveredCity, setHoveredCity] = useState(null);

  // Dynamic Cities State
  const [cities, setCities] = useState(["Please Select"]);

  // Form Data State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedCity, setSelectedCity] = useState("Please Select");
  const [referralCode, setReferralCode] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [errors, setErrors] = useState({});

  const isDesktop = windowWidth >= 1024;

  // Utility to handle PHP warnings before JSON content
  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf("{");
      const arrayStart = text.indexOf("[");
      let start = -1;
      if (jsonStart !== -1 && arrayStart !== -1)
        start = Math.min(jsonStart, arrayStart);
      else if (jsonStart !== -1) start = jsonStart;
      else if (arrayStart !== -1) start = arrayStart;

      if (start !== -1) return JSON.parse(text.substring(start));
      return JSON.parse(text);
    } catch (e) {
      console.error("JSON Parse Error:", e);
      return null;
    }
  };

  // Fetch Cities Dynamically
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/city`, {
          method: "GET",
        });

        const text = await response.text();
        console.log("Raw City Response:", text);

        const data = parseSafeJson(text);

        if (data && data.data && Array.isArray(data.data)) {
          const cityNames = data.data.map(
            (item) => item.name || item.city_name,
          );
          setCities(["Please Select", ...cityNames]);
        } else if (Array.isArray(data)) {
          setCities(["Please Select", ...data]);
        } else {
          console.warn("Unexpected city response format:", data);
        }
      } catch (error) {
        console.error("City Fetch Error:", error);
        Alert.alert("Warning", "Could not load cities. Please try again.");
      }
    };
    fetchCities();
  }, []);

  const SIDE_IMAGE =
    "https://dairyfarm.alakmalak.ca/static/media/register-img.e97569897a451bdd1716.png";
  const HIDE_EYE =
    "https://dairyfarm.alakmalak.ca/static/media/hide.54b3107d160578572bcc.png";
  const NORMAL_EYE =
    "https://dairyfarm.alakmalak.ca/static/media/plus.956dd5aa572221bccd5c.png";

  const validate = () => {
    let newErrors = {};
    const nameRegex = /^[a-zA-Z\s-]+$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!firstName || firstName.trim().length < 2)
      newErrors.firstName = "First name is required (min 2 chars)";
    else if (firstName.length > 50)
      newErrors.firstName = "Maximum 50 characters allowed";
    else if (!nameRegex.test(firstName))
      newErrors.firstName = "Only letters, spaces, and hyphens allowed";

    if (!lastName || lastName.trim().length < 2)
      newErrors.lastName = "Last name is required (min 2 chars)";
    else if (lastName.length > 50)
      newErrors.lastName = "Maximum 50 characters allowed";
    else if (!nameRegex.test(lastName))
      newErrors.lastName = "Only letters, spaces, and hyphens allowed";

    if (!email) newErrors.email = "Email is required";
    else if (email.length > 100) newErrors.email = "Maximum 100 characters";
    else if (!emailRegex.test(email)) newErrors.email = "Invalid email format";

    if (!phone) newErrors.phone = "Phone number is required";
    else if (!phoneRegex.test(phone))
      newErrors.phone = "Must be a 10-digit number starting with 6-9";

    if (!password || password.length < 6)
      newErrors.password = "Minimum 6 characters required";
    else if (password.length > 32) newErrors.password = "Maximum 32 characters";

    if (!confirmPassword)
      newErrors.confirmPassword = "Confirm password is required";
    else if (confirmPassword !== password)
      newErrors.confirmPassword = "Passwords do not match";

    if (selectedCity === "Please Select")
      newErrors.city = "Please select a city from the list";

    if (!termsAccepted)
      newErrors.terms = "You must accept the Terms & Conditions";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      // Prepare the registration payload with empty string for referral if not provided
      const registrationData = {
        firstname: firstName,
        lastname: lastName,
        email: email,
        telephone: phone,
        referral_code: referralCode.trim() || "", // Sends "" instead of null
        password: password,
        confirm: confirmPassword,
        city: selectedCity,
      };

      console.log("Submitting registration data:", registrationData);

      const response = await fetch(`${API_BASE_URL}/account.register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      const text = await response.text();
      const data = parseSafeJson(text);

      if (data && data.success === 1) {
        // Success case based on your provided JSON response
        Alert.alert(
          "Success",
          `Registration successful! OTP: ${data.data.otp_verify}`,
          [
            {
              text: "OK",
              onPress: () => {
                setLoading(false);
                router.push("/signin");
              },
            },
          ],
        );
      } else {
        // Error handling for "success": 0 or other errors
        const errorMsg =
          data?.error && data.error.length > 0
            ? data.error.join(", ")
            : "Registration failed. Please check your details.";

        Alert.alert("Registration Failed", errorMsg);
        setLoading(false);
      }
    } catch (error) {
      console.error("Registration Error:", error);
      Alert.alert(
        "Connection Error",
        "Unable to connect to the server. Please try again later.",
        [{ text: "OK", onPress: () => setLoading(false) }],
      );
    }
  };
  const handleSignIn = () => router.push("/screens/LoginScreen");
  const handleTermsAndConditions = () =>
    router.push("../components/TermsAndConditions");

  return (
    <View style={styles.mainContainer}>
      <LogoLoader visible={loading} />

      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <SootheHeader />

        <View
          style={[
            styles.card,
            {
              flexDirection: isDesktop ? "row" : "column",
              width: isDesktop ? 804 : "92%",
              height: isDesktop ? 953 : undefined,
            },
          ]}
        >
          <View
            style={[
              styles.leftBranding,
              {
                width: isDesktop ? "50%" : "100%",
                paddingVertical: isDesktop ? 20 : 40,
              },
            ]}
          >
            <View style={styles.iconCircle}>
              <Image
                source={require("../../assets/images/personadd.png")}
                style={styles.iconImage}
              />
            </View>
            <Text style={styles.welcomeText}>Welcome to</Text>
            <Text style={styles.brandTitle}>Soothe Dairy Farm</Text>

            {isDesktop && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: SIDE_IMAGE }}
                  style={styles.sideProductsImage}
                  resizeMode="contain"
                />
              </View>
            )}
          </View>

          <View style={styles.formSection}>
            <Text style={styles.formHeader}>Fill the Details to Sign up</Text>

            <View style={[styles.inputGroup, { zIndex: 1000 }]}>
              <Text style={styles.label}>Select city</Text>
              <TouchableOpacity
                style={[
                  styles.pickerSubstitute,
                  errors.city && styles.errorBorder,
                ]}
                onPress={() => setIsCityExpanded(!isCityExpanded)}
              >
                <Text style={styles.pickerText}>{selectedCity}</Text>
                <Text style={styles.arrow}>▼</Text>
              </TouchableOpacity>

              {isCityExpanded && (
                <View style={styles.lightDropdown}>
                  {cities.map((city) => (
                    <TouchableOpacity
                      key={city}
                      style={[
                        styles.lightOption,
                        hoveredCity === city && styles.selectedOption,
                      ]}
                      onMouseEnter={() => setHoveredCity(city)}
                      onMouseLeave={() => setHoveredCity(null)}
                      onPress={() => {
                        setSelectedCity(city);
                        setIsCityExpanded(false);
                        setErrors((prev) => ({ ...prev, city: null }));
                      }}
                    >
                      <Text
                        style={[
                          styles.lightOptionText,
                          hoveredCity === city && styles.selectedOptionText,
                        ]}
                      >
                        {city}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {errors.city && (
                <Text style={styles.errorText}>{errors.city}</Text>
              )}
            </View>

            {[
              {
                label: "First Name",
                placeholder: "Enter First Name",
                value: firstName,
                setter: setFirstName,
                err: errors.firstName,
              },
              {
                label: "Last Name",
                placeholder: "Enter Last Name",
                value: lastName,
                setter: setLastName,
                err: errors.lastName,
              },
              {
                label: "Email ID",
                placeholder: "Enter Email address",
                value: email,
                setter: setEmail,
                err: errors.email,
                keyboard: "email-address",
              },
              {
                label: "Phone No",
                placeholder: "Enter Phone No",
                value: phone,
                setter: setPhone,
                err: errors.phone,
                keyboard: "phone-pad",
                maxLen: 10,
              },
            ].map((item, index) => (
              <View key={index} style={styles.inputGroup}>
                <Text style={styles.label}>{item.label}</Text>
                <TextInput
                  style={[styles.input, item.err && styles.errorBorder]}
                  placeholder={item.placeholder}
                  placeholderTextColor="#C4C4C4"
                  value={item.value}
                  onChangeText={item.setter}
                  keyboardType={item.keyboard || "default"}
                  maxLength={item.maxLen}
                />
                {item.err && <Text style={styles.errorText}>{item.err}</Text>}
              </View>
            ))}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.passwordWrapper,
                  errors.password && styles.errorBorder,
                ]}
              >
                <TextInput
                  style={styles.flexInput}
                  placeholder="Enter Password"
                  placeholderTextColor="#C4C4C4"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Image
                    source={{ uri: showPassword ? NORMAL_EYE : HIDE_EYE }}
                    style={styles.eyeIcon}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View
                style={[
                  styles.passwordWrapper,
                  errors.confirmPassword && styles.errorBorder,
                ]}
              >
                <TextInput
                  style={styles.flexInput}
                  placeholder="Confirm Password"
                  placeholderTextColor="#C4C4C4"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Image
                    source={{
                      uri: showConfirmPassword ? NORMAL_EYE : HIDE_EYE,
                    }}
                    style={styles.eyeIcon}
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Referral code (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter Referral Code"
                placeholderTextColor="#C4C4C4"
                value={referralCode}
                onChangeText={setReferralCode}
              />
            </View>

            <View style={styles.termsRow}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  termsAccepted && styles.checkboxActive,
                  errors.terms && styles.errorBorder,
                ]}
                onPress={() => {
                  setTermsAccepted(!termsAccepted);
                  setErrors((prev) => ({ ...prev, terms: null }));
                }}
              >
                {termsAccepted && <Text style={styles.checkMark}>✓</Text>}
              </TouchableOpacity>
              <TouchableOpacity onPress={handleTermsAndConditions}>
                <Text style={styles.termsText}>Terms & Conditions</Text>
              </TouchableOpacity>
            </View>
            {errors.terms && (
              <Text style={[styles.errorText, { alignSelf: "flex-start" }]}>
                {errors.terms}
              </Text>
            )}

            <TouchableOpacity
              style={[styles.signUpBtn, loading && styles.signUpBtnDisabled]}
              onPress={handleSignUp}
              disabled={loading}
            >
              <Text style={styles.signUpBtnText}>
                {loading ? "SIGNING UP..." : "SIGN UP"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.loginLink} onPress={handleSignIn}>
              <Text style={styles.footerText}>
                Already have an account?{" "}
                <Text style={styles.signInText}>sign in</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#fdfdfd" },
  scrollContent: { paddingBottom: 40, alignItems: "center", width: "100%" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 30,
    marginTop: 60,
    overflow: "visible",
    borderWidth: 1,
    borderColor: "#eee",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  leftBranding: {
    backgroundColor: "#00265F",
    padding: 25,
    overflow: "hidden",
    borderRadius: 30,
  },
  imageContainer: {
    position: "absolute",
    bottom: -20,
    left: -10,
    width: "110%",
    height: 250,
  },
  sideProductsImage: { width: "100%", height: "100%" },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#e1dfca",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  iconImage: { width: 35, height: 35 },
  welcomeText: { color: "#fff", fontSize: 28, fontWeight: "400" },
  brandTitle: { color: "#fff", fontSize: 28, fontWeight: "600" },
  formSection: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 30,
    alignItems: "center",
    width: "100%",
  },
  formHeader: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 20,
    alignSelf: "flex-start",
    maxWidth: 309,
    width: "100%",
    marginLeft: "auto",
    marginRight: "auto",
  },
  inputGroup: { marginBottom: 12, width: "100%", maxWidth: 309, zIndex: 1 },
  label: { fontSize: 14, color: "#000000", marginBottom: 5, fontWeight: "500" },
  input: {
    height: 47,
    width: "100%",
    borderWidth: 1,
    borderColor: "#D1D1D1",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#000",
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 47,
    width: "100%",
    borderWidth: 1,
    borderColor: "#D1D1D1",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  flexInput: { flex: 1, height: "100%", fontSize: 14 },
  eyeIcon: { width: 20, height: 20, opacity: 0.6 },
  pickerSubstitute: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 45,
    width: "100%",
    borderWidth: 1,
    borderColor: "#D1D1D1",
    borderRadius: 8,
    paddingHorizontal: 12,
  },

  lightDropdown: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    width: "100%",
    position: "absolute",
    top: 70,
    left: 0,
    borderWidth: 1,
    borderColor: "#D1D1D1",
    zIndex: 1000,
    elevation: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  lightOption: {
    padding: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  selectedOption: { backgroundColor: "#0066ffff" },
  lightOptionText: { color: "#000000ff", fontSize: 12 },
  selectedOptionText: { color: "#FFFFFF", fontWeight: "bold" },

  errorBorder: { borderColor: "#FF0000" },
  errorText: {
    color: "#FF0000",
    fontSize: 11,
    marginTop: 2,
    fontWeight: "500",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 309,
    marginVertical: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: "#333",
    marginRight: 10,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: { backgroundColor: "#00265F", borderColor: "#00265F" },
  checkMark: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  termsText: {
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
    color: "#00265F",
  },
  signUpBtn: {
    backgroundColor: "#00265F",
    borderRadius: 10,
    width: "100%",
    maxWidth: 309,
    height: 47,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  signUpBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  loginLink: { marginTop: 15 },
  footerText: { fontSize: 14, color: "#666", textAlign: "center" },
  signInText: {
    color: "#00265F",
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
