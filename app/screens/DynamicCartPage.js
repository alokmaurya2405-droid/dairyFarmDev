import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';
import { emptyCartApi, fetchCartList, removeFromCartApi } from "../services/api"; // ← ADD emptyCartApi here

export default function CartPage() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  const { user, isLoading: authLoading } = useAuth();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  /* ================= AUTH REDIRECT ================= */
  useEffect(() => {
    if (!authLoading && (!user || user.customer_id === "undefined")) {
      router.replace('/signin'); 
    }
  }, [user, authLoading]);

  /* ================= DATA LOADING ================= */
  const loadCart = async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;

    try {
      setLoading(true);
      const result = await fetchCartList(user.customer_id); 
      const items = result?.data?.cart || result?.cart || [];
      setCartItems(items);
    } catch (err) {
      console.error("Load Cart Error:", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (user) loadCart(); 
  }, [user]);

  /* ================= ACTIONS ================= */

const handleEmptyCart = async () => {
    const currentId = user?.customer_id;
    if (!currentId) return;

    try {
      setLoading(true);
      console.log("🚀 POST trigger emptyCartApi for:", currentId);
      
      const result = await emptyCartApi(String(currentId));
      
      if (String(result?.success) === "1") {
        setCartItems([]); 
        Alert.alert("Success", "Cart cleared.");
      }
    } catch (err) {
      console.error("🔴 Error emptying cart:", err);
    } finally {
      await loadCart();
      setLoading(false);
    }
  };

const emptyCart = async (customerId) => {
  console.log(customerId);
  
  try {
    setLoading(true);
    const result = await emptyCartApi(String(customerId));
    
    console.log("Full API Response:", result); // Check if success is 1 or "1"
    
    if (String(result?.success) === "1") {
       setCartItems([]);
       console.log("Local state cleared successfully.");
    }
  } catch (err) {
    console.error("API Call Failed:", err);
  } finally {
    setLoading(false);
  }
};
  const getItemDetails = (item) => {
    const unitPrice = parseFloat(item.price) || 0;
    const quantity = parseInt(item.quantity) || 0;
    return { unitPrice, quantity, itemTotalPrice: quantity * unitPrice };
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => {
      const { itemTotalPrice } = getItemDetails(item);
      return sum + itemTotalPrice;
    }, 0);
  };

  const renderDeliveryPattern = (item, unitPrice) => {
    const type = item.subscription?.subscription_type?.toLowerCase() || "";
    const subValue = item.subscription?.subscription_value || "1";
    const priceStr = unitPrice.toFixed(2);

    if (type === "alternate") {
      return `Day 1 | ₹${priceStr} x ${subValue}\nDay 2 | ₹${priceStr} x 0`;
    }
    if (type === "varying") {
      const values = String(subValue).split(',');
      return `Day 1 | ₹${priceStr} x ${values[0] || 0}\nDay 2 | ₹${priceStr} x ${values[1] || 0}`;
    }
    return `₹${priceStr} x ${subValue}`;
  };

  /* ================= CONDITIONAL RENDERING ================= */

  if (authLoading || (loading && cartItems.length === 0)) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#08245c" />
      </View>
    );
  }
         
  // EMPTY STATE UI
  if (cartItems.length === 0) {
    return (
      <View style={styles.root}>
        <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty!</Text>
          <Text style={styles.emptySubtitle}>Add some fresh farm products to your cart to get started.</Text>
          <TouchableOpacity 
            style={styles.shopNowBtn} 
            onPress={() => router.replace('/')}
          >
            <Text style={styles.shopNowText}>START SHOPPING</Text>
          </TouchableOpacity>
        </View>
        <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />
      
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={[styles.mainWrapper, isDesktop && styles.desktopWrapper]}>
          
          {/* LEFT COLUMN: Items List */}
          <View style={styles.leftCol}>
            <View style={styles.cartHeaderRow}>
              <Text style={styles.cartTitle}>Cart ({cartItems.length} items)</Text>
              <TouchableOpacity onPress={handleEmptyCart}>
                <Text style={styles.emptyCartText}>EMPTY CART</Text>
              </TouchableOpacity>
            </View>

            {cartItems.map((item) => {
              const { unitPrice, quantity, itemTotalPrice } = getItemDetails(item);
              return (
                <View key={item.cart_id} style={styles.cartCard}>
                  <View style={styles.cardMainContent}>
                    <Image source={{ uri: item.image }} style={styles.productImg} />
                    <View style={styles.cardDetails}>
                      <Text style={styles.itemNameText}>
                        {item.name} <Text style={styles.itemVolumeText}>({item.option?.[0]?.value || ""})</Text>
                      </Text>
                      
                      <Text style={styles.metaText}>
                        {renderDeliveryPattern(item, unitPrice)} | {item.subscription?.subscription_type}
                      </Text>

                      <View style={styles.totalsRow}>
                        <Text style={styles.totalPriceLabel}>Total: ₹{itemTotalPrice.toFixed(2)}</Text>
                        <Text style={styles.totalQtyLabel}>Qty: {quantity}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <TouchableOpacity
  style={styles.footerBtn}
  onPress={() => {
    // Convert option array → object { "239": "66" }
    const currentOption = {};
    if (item.option && Array.isArray(item.option)) {
      item.option.forEach(opt => {
        currentOption[String(opt.product_option_id)] =
          String(opt.product_option_value_id);
      });
    }

    router.push({
      pathname: "/screens/ModifyItemPage",
      params: {
        // 🔑 REQUIRED IDENTIFIERS
        cart_id: String(item.cart_id),
        product_id: String(item.product_id),

        // 🔑 PRODUCT DISPLAY (THIS FIXES IMAGE / NAME / PRICE)
        name: item.name,
        image: item.image,
        price: item.price,
        volume: item.option?.[0]?.value || "",

        // 🔑 SUBSCRIPTION DATA (THIS FIXES DELIVERY TYPE & QTY)
        subscription_type: item.subscription_type,
        subscription_value: item.subscription_value,
        subscription_duration: item.subscription_duration,
        start_date: item.start_date,

        // 🔑 OPTION DATA (THIS FIXES OPTION SELECTION)
        current_option: JSON.stringify(currentOption),
      },
    });
  }}
>
  <Text style={styles.footerBtnText}>Modify</Text>
</TouchableOpacity>


                    <View style={styles.footerDividerV} />

                    <TouchableOpacity 
                      style={styles.footerBtn} 
                      onPress={() => removeFromCartApi(item.cart_id, user.customer_id).then(loadCart)}
                    >
                      <Text style={styles.footerBtnText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>

          {/* RIGHT COLUMN: Summary */}
          <View style={styles.rightCol}>
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>₹{calculateSubtotal().toFixed(2)}</Text>
              </View>
              <View style={[styles.summaryRow, { marginTop: 10, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 }]}>
                <Text style={styles.summaryLabelBold}>Total</Text>
                <Text style={styles.summaryValueBold}>₹{calculateSubtotal().toFixed(2)}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.placeOrderBtn}> 
              <Text style={styles.placeOrderText}>PLACE YOUR ORDER</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>     
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fcfcfc' },
  container: { flex: 1 },
  contentContainer: { paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mainWrapper: { padding: 15, flexDirection: 'column' },
  desktopWrapper: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 60 },
  leftCol: { flex: 2 },
  rightCol: { flex: 1, marginLeft: 20, marginTop: 20 },
  cartHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cartTitle: { fontSize: 20, fontWeight: 'bold', color: '#08245c' },
  emptyCartText: { color: 'red', fontWeight: 'bold', fontSize: 12 },
  cartCard: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  cardMainContent: { flexDirection: 'row', padding: 15 },
  productImg: { width: 80, height: 80, borderRadius: 8 },
  cardDetails: { flex: 1, marginLeft: 15 },
  itemNameText: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  itemVolumeText: { color: '#666', fontWeight: 'normal' },
  metaText: { fontSize: 12, color: '#777', marginVertical: 5 },
  totalsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  totalPriceLabel: { fontWeight: 'bold', color: '#08245c' },
  totalQtyLabel: { color: '#444' },
  cardFooter: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingVertical: 10 },
  footerBtn: { flex: 1, alignItems: 'center' },
  footerBtnText: { color: '#08245c', fontWeight: '600' },
  footerDividerV: { width: 1, backgroundColor: '#f0f0f0' },
  sectionContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 10, elevation: 2 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 },
  summaryLabel: { color: '#666' },
  summaryValue: { fontWeight: '600' },
  summaryLabelBold: { fontSize: 16, fontWeight: 'bold' },
  summaryValueBold: { fontSize: 16, fontWeight: 'bold', color: '#08245c' },
  placeOrderBtn: { backgroundColor: '#08245c', padding: 15, borderRadius: 8, marginTop: 20, alignItems: 'center' },
  placeOrderText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  
  // Empty State Styles
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 60, marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: 'bold', color: '#08245c', marginBottom: 10 },
  emptySubtitle: { textAlign: 'center', color: '#666', marginBottom: 30 },
  shopNowBtn: { backgroundColor: '#08245c', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 25 },
  shopNowText: { color: '#fff', fontWeight: 'bold' }
});