import { useEffect, useState } from "react"; // Added hooks
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import LogoLoader from "../app/components/LogoLoader"; // Ensure the path is correct
import SootheHeader from "../app/components/SootheHeader";

const NAVY = "#001B44";
const BEIGE_LIGHT = "#F1F0E2";

export default function Inquirypage() {
  const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(true); // Added loading state

  const isDesktop = width >= 768;
  const isMobile = width < 768;

  // Initial load effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <SootheHeader />

      {/* 1. LogoLoader - Header stays visible in background */}
      <LogoLoader visible={loading} message="loading..." />

      {/* 2. Content - Visible only after loading */}
      {!loading && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            { paddingBottom: isMobile ? 40 : 20 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.mainCard,
              {
                width: isDesktop ? 800 : "92%",
                maxWidth: 800,
                height: isDesktop ? 550 : "auto",
                flexDirection: isDesktop ? "row" : "column",
                marginTop: isMobile ? 50 : 100,
              },
            ]}
          >
            {/* LEFT SIDE - Product Showcase (Blue Part) */}
            <View
              style={[
                styles.leftSide,
                {
                  width: isDesktop ? "50%" : "100%",
                  minHeight: isMobile ? 120 : 280,
                  padding: isMobile ? 15 : 0,
                  justifyContent: isMobile ? "center" : "space-between",
                },
              ]}
            >
              <View
                style={[
                  styles.leftOverlay,
                  isMobile && {
                    padding: 10,
                    flexDirection: "row",
                    alignItems: "center",
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconCircle,
                    isMobile && {
                      marginBottom: 0,
                      marginRight: 12,
                      width: 40,
                      height: 40,
                    },
                  ]}
                >
                  <Image
                    source={require("../assets/images/personadd.png")}
                    style={[
                      styles.userIcon,
                      isMobile && { width: 22, height: 22 },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.contactTitle,
                    isMobile && { fontSize: 20, marginTop: 0 },
                  ]}
                >
                  For Inquiry
                </Text>
              </View>

              {!isMobile && (
                <Image
                  source={require("../assets/images/welcome-card.png")}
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
                  width: isDesktop ? "50%" : "100%",
                  padding: isMobile ? 20 : 35,
                  paddingTop: isMobile ? 25 : 35,
                },
              ]}
            >
              <View style={styles.formContainer}>
                <Text style={[styles.label, isMobile && { fontSize: 14 }]}>
                  Name
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      width: isDesktop ? 340 : "100%",
                      height: isMobile ? 42 : 45,
                      fontSize: isMobile ? 13 : 14,
                    },
                  ]}
                  placeholder="Enter Name"
                  placeholderTextColor="#A9A9A9"
                />

                <Text style={[styles.label, isMobile && { fontSize: 14 }]}>
                  Description
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      width: isDesktop ? 340 : "100%",
                      height: isMobile ? 80 : 95,
                      textAlignVertical: "top",
                      fontSize: isMobile ? 13 : 14,
                    },
                  ]}
                  placeholder="Enter description"
                  placeholderTextColor="#A9A9A9"
                  multiline
                />

                <Text style={[styles.label, isMobile && { fontSize: 14 }]}>
                  Email ID
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      width: isDesktop ? 340 : "100%",
                      height: isMobile ? 42 : 45,
                      fontSize: isMobile ? 13 : 14,
                    },
                  ]}
                  placeholder="Enter Email address"
                  placeholderTextColor="#A9A9A9"
                  keyboardType="email-address"
                />

                <Text style={[styles.label, isMobile && { fontSize: 14 }]}>
                  Phone No
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      width: isDesktop ? 340 : "100%",
                      height: isMobile ? 42 : 45,
                      fontSize: isMobile ? 13 : 14,
                    },
                  ]}
                  placeholder="Enter Phone No"
                  placeholderTextColor="#A9A9A9"
                  keyboardType="phone-pad"
                />

                <TouchableOpacity
                  style={[
                    styles.submitBtn,
                    {
                      width: isDesktop ? 340 : "100%",
                      height: isMobile ? 45 : 45,
                      marginTop: 10,
                    },
                  ]}
                >
                  <Text
                    style={[styles.submitText, isMobile && { fontSize: 15 }]}
                  >
                    SUBMIT
                  </Text>
                </TouchableOpacity>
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
    paddingVertical: 20,
  },
  mainCard: {
    backgroundColor: "#fff",
    borderRadius: 35,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#000000",
  },
  leftSide: {
    backgroundColor: "#02225D",
    position: "relative",
  },
  bgImage: {
    width: "90%",
    height: "60%",
    alignSelf: "center",
    position: "absolute",
    bottom: 10,
  },
  leftOverlay: {
    padding: 35,
    zIndex: 2,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: BEIGE_LIGHT,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  userIcon: {
    width: 32,
    height: 32,
  },
  contactTitle: {
    fontSize: 30,
    fontWeight: "700",
    color: "#fff",
  },
  rightSide: {
    justifyContent: "center",
    alignItems: "center",
  },
  formContainer: {
    alignItems: "flex-start",
    width: "100%",
  },
  label: {
    fontSize: 16,
    color: "#000000",
    marginBottom: 6,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#9A9A9A",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  submitBtn: {
    backgroundColor: "#02225D",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
