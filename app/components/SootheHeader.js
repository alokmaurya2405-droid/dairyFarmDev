import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useMenu } from "../../context/MenuContext";
const BASE_API =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

export default function SootheHeader({ isHome = false }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { setOpen } = useMenu();
  const [cartCount, setCartCount] = useState(0);
  const pathname = usePathname();
  const isDesktop = width >= 1024;
  const isMobile = width < 768;

  const HEADER_HEIGHT = 85;
  const ICON_SIZE = isMobile ? 60 : 64;
  const LOGO_SIZE = 110;
  const currentPath = pathname.toLowerCase();
  // Logo position
  const LOGO_TOP = isDesktop ? 5 : isMobile ? 55 : 10;

  // Calculate how much the logo hangs below the header to set the box height
  // LOGO_TOP (55) + LOGO_SIZE (110) - HEADER_HEIGHT (85) = 80px total height
  // We subtract the header height to get just the "overflow" part
  const MOBILE_SPACER_HEIGHT = LOGO_TOP + LOGO_SIZE - HEADER_HEIGHT - 20;

  const isSpecialPage =
    isHome || // Home page has ProductScreen component
    pathname?.toLowerCase().includes("webproductsscreen") ||
    currentPath.includes("/products");

  const spacerColor = isSpecialPage ? "#D6D1B3" : "#FFFFFF";
  console.log("🎨 Is Home:", isHome);
  console.log("🎨 Pathname:", pathname);
  console.log("🎨 Is special page:", isSpecialPage);
  console.log("🎨 Spacer color:", spacerColor);

  useEffect(() => {
    fetchCartCount();
  }, []);

  const fetchCartCount = async () => {
    try {
      const customerId = await AsyncStorage.getItem("customer_id");
      if (!customerId) return setCartCount(0);
      const response = await fetch(`${BASE_API}/cart.list`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer_id: customerId }),
      });
      const data = await response.json();
      const cartItems = data?.data?.cart || [];
      setCartCount(Array.isArray(cartItems) ? cartItems.length : 0);
    } catch (error) {
      setCartCount(0);
    }
  };

  return (
    <View style={styles.outerContainer}>
      {/* MAIN HEADER BAR */}
      <View style={[styles.headerMain, { height: HEADER_HEIGHT }]}>
       <View
    style={[
      styles.leftSection,
      isDesktop ? { flex: 3, justifyContent: "center" } : { flex: 2, justifyContent: "flex-start" },
    ]}
  >
    <TouchableOpacity
      style={[
        styles.pillButton,
        isDesktop && { paddingHorizontal: 40, paddingVertical: 12 },
        !isDesktop && { paddingHorizontal: 10, paddingVertical: 8, maxWidth: 140 } // Stabilize mobile size
      ]}
      onPress={() => router.push("/products")}
    >
      <Text 
        style={styles.pillText} 
        numberOfLines={1} // Prevents height from increasing if text tries to wrap
        ellipsizeMode="tail"
      >
        OUR PRODUCTS
      </Text>
      <Image
        source={require("../../assets/images/downchevron.png")}
        style={[styles.chevron, isDesktop && { width: 16, height: 16 }]}
        resizeMode="contain"
      />
    </TouchableOpacity>
  </View>

        {isDesktop && <View style={{ flex: 1 }} />}

        <View
          style={[
            styles.rightSection,
            isDesktop ? { flex: 3, justifyContent: "center" } : { flex: 3.5 },
          ]}
        >
          <View style={styles.iconContainerRow}>
            <TouchableOpacity
              onPress={() => router.push("/ProfilePage")}
              style={[styles.iconWrapper, isMobile && { marginRight: -18 }]}
            >
              <Image
                source={require("../../assets/images/profile.png")}
                style={{ width: ICON_SIZE, height: ICON_SIZE }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/WalletScreen")}
              style={[styles.iconWrapper, isMobile && { marginRight: -18 }]}
            >
              <Image
                source={require("../../assets/images/wallet.png")}
                style={{ width: ICON_SIZE, height: ICON_SIZE }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconWrapper, isMobile && { marginRight: -18 }]}
              onPress={() => router.push("/cart")}
            >
              <Image
                source={require("../../assets/images/shopping.png")}
                style={{ width: ICON_SIZE, height: ICON_SIZE }}
                resizeMode="contain"
              />
              {cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => setOpen(true)}
            >
              <Image
                source={require("../../assets/images/menu.png")}
                style={{
                  width: isDesktop ? 90 : ICON_SIZE,
                  height: isDesktop ? 90 : ICON_SIZE,
                  tintColor: "#01225c",
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* ⬇️ THE NEW BOX: Only for small devices */}
      {isMobile && (
        <View
          style={{
            height: MOBILE_SPACER_HEIGHT,
            backgroundColor: spacerColor,
            width: "100%",
          }}
        />
      )}

      {/* FLOATING LOGO */}
      <View
        style={[
          styles.logoContainer,
          {
            top: LOGO_TOP,
            width: LOGO_SIZE,
            height: LOGO_SIZE,
            marginLeft: -(LOGO_SIZE / 2),
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.logoCircle, { marginTop: isDesktop ? -10 : -2 }]}
          onPress={() => router.replace("/")}
          activeOpacity={0.9}
        >
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
    backgroundColor: "transparent",
    zIndex: 100,
    position: "relative",
  },
  headerMain: {
    width: "100%",
    backgroundColor: "#e2e0cb",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    zIndex: 10,
  },
  leftSection: { flexDirection: "row", alignItems: "center" },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  iconContainerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  pillButton: {
  backgroundColor: "#002157",
  paddingHorizontal: 14,
  paddingVertical: 10, // Reduced slightly for better mobile vertical centering
  borderRadius: 14,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center", // Center content inside the pill
},
  pillText: { 
  color: "#fff", 
  fontSize: 12, 
  fontWeight: "600", 
  marginRight: 4,
  includeFontPadding: false, // Fixes Android vertical alignment issues
  textAlignVertical: "center",
},
  chevron: { width: 10, height: 10, tintColor: "#fff" },
  iconWrapper: { justifyContent: "center", alignItems: "center" },
  menuButton: { justifyContent: "center", alignItems: "center" },
  logoContainer: {
    position: "absolute",
    left: "50%",
    zIndex: 50,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: { elevation: 5 },
    }),
  },
  logoCircle: {
    width: "100%",
    height: "100%",
    borderRadius: 55,
    backgroundColor: "#e2e0cb", // Updated to match your previous preference
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 6,
    borderColor: "#e2e0cb",
  },
  logoImage: { width: "90%", height: "90%" },
  badge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#002157",
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E4CB",
  },
  badgeText: { color: "#fff", fontSize: 8, fontWeight: "900" },
});
