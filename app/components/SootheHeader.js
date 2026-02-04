import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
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
import { useMenu } from '../../context/MenuContext';

const BASE_API = "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

export default function SootheHeader() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { setOpen } = useMenu();
  const [cartCount, setCartCount] = useState(0);

  const isMobile = width < 768;
  
  // Responsive Settings
  const HEADER_HEIGHT = 85; // Fixed header height as requested
  const ICON_SIZE = isMobile ? 60 : 60;
  const LOGO_SIZE = 110;
  
  // The 'Hanging' Logic: 
  // We position the logo's top relative to the header. 
  // 45 means it starts about halfway down the 85px header, hanging below.
  const LOGO_TOP = isMobile ? 45 : 10; 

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
      {/* MAIN HEADER BAR - Height is fixed at 85 */}
      <View style={[styles.headerMain, { height: HEADER_HEIGHT }]}>
        
        {/* LEFT: Product Pill */}
        <View style={styles.leftSection}>
          <TouchableOpacity
            style={styles.pillButton}
            onPress={() => router.push("/products")}
          >
            <Text style={styles.pillText}>
              {width < 400 ? "PRODUCTS" : "OUR PRODUCTS"}
            </Text>
            <Image
              source={require("../../assets/images/downchevron.png")}
              style={styles.chevron}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* RIGHT: Icons (45x45 for Mobile) */}
        <View style={styles.rightSection}>
          <TouchableOpacity style={styles.iconWrapper}>
            <Image 
              source={require("../../assets/images/profile.png")} 
              style={{ width: ICON_SIZE, height: ICON_SIZE }} 
              resizeMode="contain" 
            />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push("/WalletScreen")}
            style={styles.iconWrapper}
          >
            <Image 
              source={require("../../assets/images/wallet.png")} 
              style={{ width: ICON_SIZE, height: ICON_SIZE }} 
              resizeMode="contain" 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconWrapper}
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
              style={{ width: ICON_SIZE, height: ICON_SIZE }} 
              resizeMode="contain" 
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* THE HANGING LOGO 
          This is positioned absolutely so it doesn't push the header height.
      */}
      <View style={[
        styles.logoContainer, 
        { 
          top: LOGO_TOP,
          width: LOGO_SIZE,
          height: LOGO_SIZE,
          marginLeft: -(LOGO_SIZE / 2)
        }
      ]}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
    backgroundColor: "transparent",
    zIndex: 100,
    position: 'relative',
    // We DO NOT set a height here so the logo can hang freely
  },
  headerMain: {
    width: "100%",
    backgroundColor: "#E5E4CB", // The beige bar color
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    zIndex: 10,
    height:84,

  },
  leftSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  rightSection: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    
  },
  pillButton: {
    backgroundColor: "#002157",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pillText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  chevron: {
    width: 12,
    height: 12,
    tintColor: '#fff'
  },
  iconWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  menuButton: {
   
    borderRadius: 12,
    marginLeft: 5,
    justifyContent: "center",
    alignItems: "center",
  },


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
      android: {
        elevation: 5,
      },
    }),
  },
  logoCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
    backgroundColor: "#E5E4CB",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 6,
    borderColor: 'rgba(229, 228, 203, 0.5)',
    
    // ⬇️ UPDATED LOGIC HERE
    // For small devices, we set marginTop to 0 or a positive number to push it down.
    // If you aren't passing a variable, change -20 to 5 or 10 manually:
    marginTop: 5, 
  },



  
  logoImage: {
    width: "90%",
    height: "90%",
  },
  badge: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "#002157",
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E5E4CB",
  },
  badgeText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "900",
  },
});