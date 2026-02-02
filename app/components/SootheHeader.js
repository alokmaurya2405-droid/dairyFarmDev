import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { Menu, ShoppingBag, User, Wallet } from "lucide-react-native";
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
import { useAuth } from "../../context/AuthContext";
import { useMenu } from '../../context/MenuContext';

const BASE_API =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

export default function SootheHeader() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
   const { setOpen } = useMenu();
   

  const [cartCount, setCartCount] = useState(0);

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const horizontalPadding = isMobile ? 15 : isTablet ? 30 : width * 0.08;

  /* ================= CART COUNT (UNCHANGED LOGIC) ================= */
useEffect(() => {
  fetchCartCount();
}, []);



  const fetchCartCount = async () => {
  try {
    const customerId = await AsyncStorage.getItem("customer_id");

    if (!customerId) {
      setCartCount(0);
      return;
    }

    const response = await fetch(
      "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/cart.list",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_id: customerId,
        }),
      }
    );

    const data = await response.json();
    console.log("🛒 CART RESPONSE:", data);

    // ✅ CORRECT VARIABLE
    const cartItems = data?.data?.cart || [];

    setCartCount(Array.isArray(cartItems) ? cartItems.length : 0);
  } catch (error) {
    console.error("Cart count error:", error);
    setCartCount(0);
  }
};




  /* ================= MENU ================= */
  const handleMenuPress = () => {
    if (!user) {
      router.push("/signin");
      return;
    }
    if (Platform.OS === "web") setMenuOpen(true);
    else router.push("/menu");
  };

  return (
    <View style={styles.outerContainer}>
      {/* MAIN HEADER */}
      <View style={[styles.headerMain, { paddingHorizontal: horizontalPadding }]}>
        {/* LEFT */}
        <View style={styles.sideSection}>
          <TouchableOpacity
            style={styles.pillButton}
            onPress={() => router.push("/products")}
            activeOpacity={0.85}
          >
            <Text style={styles.pillText}>
              {isMobile ? "PRODUCTS" : "OUR PRODUCTS"}
            </Text>
            <Text style={styles.chevron}>∨</Text>
          </TouchableOpacity>
        </View>

        {/* CENTER LOGO (OVERFLOW) */}
        <View style={styles.logoWrapper}>
          <TouchableOpacity
            style={styles.logoCircle}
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

        {/* RIGHT */}
        <View style={[styles.sideSection, styles.rightSection]}>
          {!isMobile && (
            <>
              <TouchableOpacity style={styles.iconCircle}>
                <User size={24} color="#002157" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconCircle}>
                <Wallet size={24} color="#002157" />
              </TouchableOpacity>
            </>
          )}

          {/* CART */}
          <TouchableOpacity
            style={styles.iconCircle}
            onPress={() => router.push("/cart")}
          >
            <ShoppingBag size={24} color="#002157" />
            {cartCount > 0 && (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>
      {cartCount > 99 ? "99+" : cartCount}
    </Text>
  </View>
)}

          </TouchableOpacity>

          {/* MENU */}
         <TouchableOpacity
  style={styles.menuButton}
  onPress={() => setOpen(true)}   // ✅ ONLY THIS
>
  <Menu size={24} color="#fff" />
</TouchableOpacity>

        </View>
      </View>

      {/* LOWER BAR */}
      

      {/* WEB MENU */}
      
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
    backgroundColor: "#E5E4CB",
    zIndex: 100,
  },

  headerMain: {
    height: 85,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
  },

  

  sideSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  rightSection: {
    justifyContent: "flex-end",
    gap: 6,
  },

  /* LEFT PILL */
  pillButton: {
    backgroundColor: "#002157",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pillText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  chevron: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },

  /* LOGO OVERFLOW */
  logoWrapper: {
    position: "absolute",
    left: "50%",
    top: 5,
    marginLeft: -55,
    zIndex: 20,
  },
  logoCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#E5E4CB",
    justifyContent: "center",
    alignItems: "center",
    
    
   
  },
  logoImage: {
    width: 90,
    height: 90,
  },

  /* ICONS */
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  badge: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "#002157",
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E5E4CB",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "700",
  },

  menuButton: {
    backgroundColor: "#002157",
    padding: 10,
    borderRadius: 12,
    marginLeft: 4,
  },
});
