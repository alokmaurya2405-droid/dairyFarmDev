import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Alert
} from "react-native";
import { Calendar } from 'react-native-calendars';
import { addToCartApi } from "../services/api";

import { useAuth } from '../../context/AuthContext';
import LogoLoader from "../components/LogoLoader";
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';

const NAVY = "#001F54";
const BEIGE = "#F2EFE1";
const LIGHT_BORDER = "#D1D1D1";

export default function SubscribePage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user, isLoading } = useAuth();
  const isVerySmall = width <= 360; 

  const isMobile = width < 768;
  const isLarge = width >= 1024;

  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf('{');
      if (jsonStart === -1) return null;
      return JSON.parse(text.substring(jsonStart));
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    if (!isLoading && !user) {
      const timeout = setTimeout(() => {
        router.replace('/signin');
      }, 0);
      return () => clearTimeout(timeout);
    }
  }, [user, isLoading]);


  const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/';

  const todayString = useMemo(() => new Date().toISOString().split('T')[0], []);
  const tomorrowString = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  const isSubscriptionProduct = useMemo(() => {
    return params.name?.toLowerCase().includes("milk") || false;
  }, [params.name]);

  const passedPrice = useMemo(() => {
    if (!params.price) return 0;
    return parseFloat(String(params.price).replace(/[₹,\s]/g, '')) || 0;
  }, [params.price]);

  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [unitPrice, setUnitPrice] = useState(passedPrice); 
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [productOptionId, setProductOptionId] = useState(null);
  const [selectedOptionValueId, setSelectedOptionValueId] = useState(null);

  const [dailyQty, setDailyQty] = useState(1);
  const [dailyQtyDay2, setDailyQtyDay2] = useState(1);
  const [mode, setMode] = useState("subscribe"); 
  const [deliveryType, setDeliveryType] = useState("daily");
  const [startDate, setStartDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [endMonths, setEndMonths] = useState(1);
  const [showAlert, setShowAlert] = useState(false);
  const [showDuplicateAlert, setShowDuplicateAlert] = useState(false); 
  const [cartItems, setCartItems] = useState([]); 

  const [buyOnceQty, setBuyOnceQty] = useState(1);

  useEffect(() => {
    if (mode === "trial") {
      setDeliveryType("daily");
    }
  }, [mode]);

  useEffect(() => {
    const fetchCartData = async () => {
      if (user?.customer_id) {
        try {
          const response = await fetch(`${BASE_URL}cart.list`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customer_id: user.customer_id }),
          });
          const text = await response.text();
          const json = parseSafeJson(text);
          if (json?.success === 1 && json.data) {
            const items = json.data.cart || json.data;
            setCartItems(Array.isArray(items) ? items : []);
          }
        } catch (e) {
          console.error("Error fetching cart:", e);
        }
      }
    };
    fetchCartData();
  }, [user]);

  const getDeliveryTitle = () => {
    if (deliveryType === "daily") return "Daily Delivery";
    if (deliveryType === "alternate") return "Alternate Days Delivery";
    if (deliveryType === "varying") return "Varying Delivery";
    return "";
  };

  const getDeliveryDescription = () => {
    if (deliveryType === "daily") return "Fixed quantity is delivered on everydays.";
    if (deliveryType === "alternate") return "Fixed quantity is delivered on alternate days.";
    if (deliveryType === "varying") return "Varying quantities are repeated every 2 days.\nE.g. 1 bottle today, 2 bottles tomorrow, 1 bottle days after tomorrow, followed by 2 bottles again and so on.";
    return "";
  };

  const markedDates = useMemo(() => {
    let marks = { [todayString]: { disabled: true, disableTouchEvent: true, textColor: '#D3D3D3' } };
    if (startDate) {
      const s = startDate.toISOString().split('T')[0];
      marks[s] = { selected: true, selectedColor: NAVY, selectedTextColor: '#ffffff' };
    }
    return marks;
  }, [startDate, todayString]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      const productId = params.product_id;
      if (!productId || !user) { setLoading(false); return; }
      try {
        const res = await fetch(`${BASE_URL}product_detail&product_id=${productId}&currency=INR&lang=en`);
        const text = await res.text();
        const json = parseSafeJson(text);
        if (json?.success === 1 && json.data?.[0]) {
          const item = json.data[0];
          setUnitPrice(parseFloat(item.actual_price) || passedPrice);
          item.options?.forEach((optGroup) => {
            setProductOptionId(optGroup.product_option_id);
            optGroup.product_option_value?.forEach((val) => {
              if (params.volume && val.name.toLowerCase().trim() === params.volume.toLowerCase().trim()) {
                setSelectedOptionValueId(val.product_option_value_id);
              }
            });
          });
        }
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    fetchProductDetails();
  }, [params.product_id, params.volume, passedPrice, user]);

  const calculation = useMemo(() => {
    if (!isSubscriptionProduct) {
      return { totalCost: buyOnceQty * unitPrice, totalQuantity: buyOnceQty };
    }
    const totalDays = mode === "trial" ? 7 : Number(endMonths) * 30; 
    let runningQty = 0;
    for (let i = 0; i < totalDays; i++) {
      if (deliveryType === "daily") runningQty += dailyQty;
      else if (deliveryType === "alternate") { if (i % 2 === 0) runningQty += dailyQty; }
      else if (deliveryType === "varying") runningQty += i % 2 === 0 ? dailyQty : dailyQtyDay2;
    }
    return { totalCost: runningQty * unitPrice, totalQuantity: runningQty };
  }, [endMonths, deliveryType, dailyQty, dailyQtyDay2, unitPrice, mode, buyOnceQty, isSubscriptionProduct]);

  const checkProductExists = () => {
    if (!Array.isArray(cartItems) || cartItems.length === 0) return false;
    return cartItems.some(item => {
      const currentName = params.name?.toLowerCase().trim().split('(')[0].trim();
      const cartName = item.name?.toLowerCase().trim().split('(')[0].trim();
      return currentName === cartName;
    });
  };

  const handleSave = async () => {
    if (isSubscriptionProduct && !startDate) { 
      setShowAlert(true); 
      return; 
    }

    if (checkProductExists()) {
      setShowDuplicateAlert(true);
      return;
    }

    const activeCustomerId = user?.customer_id || user?.user_id;

    if (!activeCustomerId) {
      Alert.alert("Error", "User session not found. Please sign in again.");
      router.replace('/signin');
      return;
    }

    setAddingToCart(true);
    try {
      let result;
      if (isSubscriptionProduct) {
        result = await addToCartApi({
          cart_id: params.cart_id,
          customerId: activeCustomerId,
          productId: params.product_id,
          quantity: calculation.totalQuantity,
          productOptionId,
          optionValueId: selectedOptionValueId,
          deliveryType,
          subscriptionValue: deliveryType === "varying" ? `${dailyQty},${dailyQtyDay2}` : dailyQty.toString(),
          startDate, 
          durationMonths: mode === "trial" ? "0.25" : endMonths,
          subscriptionPlanId: deliveryType === "varying" ? "2" : deliveryType === "alternate" ? "3" : "1",
          deliveryTime: "12:30", 
          is_trial: mode === "trial" ? "1" : "0"
        });
      } else {
        const buyOncePayload = {
          customer_id: activeCustomerId,
          cart: [{
            product_id: params.product_id,
            quantity: buyOnceQty,
            option: productOptionId && selectedOptionValueId ? { [productOptionId]: selectedOptionValueId } : {}
          }]
        };
        result = await addToCartApi(buyOncePayload);
      }
      if (result?.success == 1) router.replace("/cart");
    } catch (e) { console.error(e); } finally { setAddingToCart(false); }
  };

return (
    <View style={styles.root}>
      <LogoLoader visible={loading} message="Loading..." />

      <ScrollView contentContainerStyle={[styles.scrollContent, loading && { opacity: 0.3 }]}>
        <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />

        <View style={[
          styles.mainCard, 
          isMobile && { width: '92%', padding: 25, marginTop: 20 },
          !isMobile && !isLarge && { width: '80%' }
        ]}>
          <View style={styles.headerRow}>
            <View style={styles.imageCircle}>
              <Image source={{ uri: params.image }} style={styles.cardImage} resizeMode="contain" />
            </View>
            <View style={styles.headerTextCol}>
              <Text style={styles.cardTitle}>{params.name}</Text>
              <Text style={styles.cardPrice}>Price: ₹{unitPrice.toFixed(0)}</Text>
              <Text style={styles.cardVolume}>{params.volume || ""}</Text>
            </View>
          </View>

          <View style={styles.hr} />

          {!isSubscriptionProduct ? (
            <View>
              <View style={styles.toggleBarContainerbuyOnce}>
                <View style={styles.badgeNavy}>
                  <Text style={badgeStyles.badgeText}>BUY ONCE</Text>
                </View>
              </View>

              <View style={styles.rowBetween}>
                <Text style={styles.labelSection}>Quantity</Text>
                <View style={styles.inputRightWrap}>
                    <View style={[styles.qtyPickerSimple, isVerySmall && { minWidth: 90, maxWidth: 180, height: 44 }]}>
                      <TouchableOpacity onPress={() => setBuyOnceQty(Math.max(1, buyOnceQty - 1))} style={[styles.qtyAction, isVerySmall && { width: 35 }]}>
                        <Text style={[styles.qtySymbol, isVerySmall && { fontSize: 18 }]}>−</Text>
                      </TouchableOpacity>
                      <Text style={[styles.qtyNumberCenter, isVerySmall && { fontSize: 15, width: 40 }]}>{buyOnceQty}</Text>
                      <TouchableOpacity onPress={() => setBuyOnceQty(buyOnceQty + 1)} style={[styles.qtyAction, isVerySmall && { width: 35 }]}>
                        <Text style={[styles.qtySymbol, isVerySmall && { fontSize: 18 }]}>+</Text>
                      </TouchableOpacity>
                    </View>
                </View>
              </View>
              <View style={styles.hrThin} />
            </View>
          ) : (
            <View>
              <View style={styles.toggleBarContainer}>
                <TouchableOpacity style={[styles.toggleActionBtn, mode === "subscribe" && styles.toggleActionActive, isLarge ? { width: 160 } : { flex: 1 }]} onPress={() => setMode("subscribe")}>
                  <Text style={[styles.toggleActionText, mode === "subscribe" && styles.toggleActionTextActive]}>SUBSCRIBE</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.toggleActionBtn, mode === "trial" && styles.toggleActionActive, isLarge ? { width: 160 } : { flex: 1 }]} onPress={() => setMode("trial")}>
                  <Text style={[styles.toggleActionText, mode === "trial" && styles.toggleActionTextActive]}>TRIAL FOR 7 DAY</Text>
                </TouchableOpacity>
              </View>

              {mode === "subscribe" && (
                <View style={[styles.radioGroupRow, isMobile && { flexWrap: 'wrap' }]}>
                  {["daily", "alternate", "varying"].map((type) => (
                    <TouchableOpacity key={type} style={styles.radioItem} onPress={() => setDeliveryType(type)}>
                      <View style={styles.radioCircleOuter}>
                        {deliveryType === type && <View style={styles.radioCircleInner} />}
                      </View>
                      <Text style={styles.radioLabelText}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Removed delivery description for trial mode */}
              {mode !== "trial" && (
                <View style={styles.descriptionBox}>
                  <Text style={styles.deliveryHeading}>{getDeliveryTitle()}</Text>
                  <Text style={styles.deliverySubtext}>{getDeliveryDescription()}</Text>
                </View>
              )}

              <View style={styles.rowBetween}>
                <Text style={styles.labelSection}>Quantity</Text>
                <View style={styles.inputRightWrap}>
                  <View style={styles.qtyPickerBordered}>
                    <TouchableOpacity onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} style={styles.qtyAction}><Text style={styles.qtySymbol}>−</Text></TouchableOpacity>
                    <Text style={styles.qtyNumberCenter}>{dailyQty}</Text>
                    <TouchableOpacity onPress={() => setDailyQty(dailyQty + 1)} style={styles.qtyAction}><Text style={styles.qtySymbol}>+</Text></TouchableOpacity>
                  </View>
                </View>
              </View>

              {/* Fixed Start Date Alignment for Android Mobile */}
              <View style={[
  styles.rowBetween, 
  { 
    justifyContent: isMobile ? 'space-between' : 'flex-start', // Less gap on desktop
    alignItems: 'center',
    gap: isMobile ? 0 : 20 // Explicit small gap for tablet/desktop
  }
]}>
  <Text style={styles.labelSection}>
    {isMobile ? `Select\nStart\nDate` : "Select Start Date"}
  </Text>
  
  <TouchableOpacity 
    style={[styles.datePickerInput, !isMobile && { width: 220 }]} 
    onPress={() => setShowPicker(true)}
  >
    <Text style={styles.dateTextPlaceholder}>
      {startDate ? startDate.toLocaleDateString("en-GB").replace(/\//g, '-') : "Select Start Date"}
    </Text>
  </TouchableOpacity>
</View>

              {mode === "subscribe" && (
                <View style={{marginTop: 15}}>
                  <Text style={styles.labelSection}>Select End Date</Text>
                  <View style={[styles.monthsRowSingle, isMobile && { flexDirection: 'column' }]}>
                    {[1, 3, 6, 12].map((m) => (
                      <TouchableOpacity 
                        key={m} 
                        style={[styles.monthBoxSmall, isMobile && { width: '100%' }]} 
                        onPress={() => { if (startDate) setEndMonths(m); else setShowAlert(true); }}
                      >
                        <View style={styles.radioCircleOuterSmall}>
                          {endMonths === m && <View style={styles.radioCircleInnerSmall} />}
                        </View>
                        <Text style={styles.monthLabelSmall}>{m} Month</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {startDate && (
                <View style={styles.totalContainer}>
                  <Text style={styles.totalText}>Total: ₹{calculation.totalCost.toFixed(0)}</Text>
                </View>
              )}

              <View style={styles.hrThin} />
            </View>
          )}

          <TouchableOpacity style={styles.btnPrimaryNavy} onPress={handleSave}>
            {addingToCart ? <ActivityIndicator color="#fff" /> : (
              <View style={styles.btnInnerContent}>
                <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#fff" />
                <Text style={styles.btnPrimaryText}> ADD ITEM</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={showAlert} transparent animationType="slide">
        <View style={styles.modalOverlay}>
            <View style={styles.alertCard}>
                <Text style={styles.alertTitle}>Please select start date</Text>
                <TouchableOpacity style={styles.alertBtn} onPress={() => setShowAlert(false)}>
                    <Text style={styles.alertBtnText}>OK, GOT IT</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>

      <Modal visible={showDuplicateAlert} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.imageMatchedCard}>
            <Text style={styles.imageMatchedText}>This product is already in your cart. You cannot add it again.</Text>
            <TouchableOpacity style={styles.imageMatchedBtn} onPress={() => setShowDuplicateAlert(false)}>
              <Text style={styles.imageMatchedBtnText}>OK, GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showPicker} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPicker(false)}>
          <View style={styles.calendarContainer}>
            <Calendar 
              minDate={tomorrowString} 
              onDayPress={(day) => { setStartDate(new Date(day.dateString)); setShowPicker(false); }} 
              markedDates={markedDates} 
              theme={{ selectedDayBackgroundColor: NAVY, todayTextColor: NAVY, arrowColor: NAVY }} 
            />
          </View>
        </TouchableOpacity>
      </Modal>

      <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>
  );
}

const badgeStyles = StyleSheet.create({
    badgeText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { alignItems: "center", paddingBottom: 90 },
  mainCard: { 
    width: 600, 
    borderRadius: 40,
    borderWidth: 1, 
    borderColor: '#a3a3a3', 
    padding: 32, 
    backgroundColor: '#fff', 
    marginTop: 80,
  },
  headerRow: { flexDirection: "row", alignItems: 'center', gap: 30 },
  imageCircle: { width: 115, height: 115, borderRadius: 57, borderWidth: 1, borderColor: '#aeaeae', justifyContent: "center", alignItems: "center" },
  cardImage: { width: 75, height: 90 },
  headerTextCol: { flex: 1 },
  cardTitle: { fontSize: 30, fontWeight: "700", color: '#000' },
  cardPrice: { fontSize: 22, color: '#333', marginTop: 4, fontWeight: '500' },
  cardVolume: { fontSize: 17, color: "#888" },
  hr: { height: 1, backgroundColor: "#aeaeae", marginVertical: 30 },
  hrThin: { height: 1, backgroundColor: "#aeaeae", marginTop: 30, marginBottom: 15 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  labelSection: { fontSize: 20, fontWeight: "500", color: '#131313' },
  inputRightWrap: {
    marginLeft: 40,
    alignSelf: 'stretch'
  },
  qtyPickerSimple: { 
    flexDirection: "row", 
    borderWidth: 1, 
    borderColor: LIGHT_BORDER, 
    borderRadius: 12, 
    height: 48, 
    minWidth: 120,    
    maxWidth: 240,
    alignItems: 'center' 
  },  
  qtyAction: { width: 42, alignItems: "center", justifyContent: "center" },
  qtySymbol: { fontSize: 20, fontWeight: "600", color: "#000" },
  qtyNumberCenter: { width: 45, textAlign: "center", fontSize: 16, fontWeight: "600", color: "#000" },  
  toggleBarContainer: { 
    flexDirection: 'row', backgroundColor: BEIGE, minHeight: 55, borderRadius: 15, padding: 6, marginBottom: 28, borderWidth: 1, borderColor: '#aeaeae', justifyContent: 'center', alignItems: 'center', gap: 10
  },
  toggleActionBtn: { justifyContent: 'center', alignItems: 'center', borderRadius: 10, height: 42 },
  toggleActionActive: { backgroundColor: NAVY },
  toggleActionText: { fontWeight: '600', color: '#000000', fontSize: 14 },
  toggleActionTextActive: { color: '#fff' },
  radioGroupRow: { flexDirection: "row", gap: 18, marginBottom: 24, justifyContent: 'center' },
  radioItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  radioCircleOuter: { width: 22, height: 22, borderWidth: 2, borderRadius: 11, borderColor: NAVY, justifyContent: "center", alignItems: "center" },
  radioCircleInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: NAVY },
  radioLabelText: { fontSize: 14, fontWeight: '300' },
  descriptionBox: { marginBottom: 28 },
  deliveryHeading: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  deliverySubtext: { fontSize: 18, color: '#1d1d1d', lineHeight: 20, fontWeight: '400' },
  qtyPickerBordered: {
    flexDirection: "row", borderWidth: 1, borderColor: LIGHT_BORDER, borderRadius: 10, height: 44, alignItems: "center", overflow: "hidden", backgroundColor: "#fff", width: 130  
  },
  datePickerInput: {
    borderWidth: 1, 
    borderColor: LIGHT_BORDER, 
    minHeight: 48, 
    borderRadius: 10, 
    paddingHorizontal: 14, 
    justifyContent: "center", 
    backgroundColor: "#fff", 
    width: 180, 
  },
  dateTextPlaceholder: { fontSize: 15, color: "#777" },
  monthsRowSingle: { flexDirection: 'row', justifyContent: 'center', marginTop: 18, gap: 4 },
  monthBoxSmall: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'flex-start', marginBottom: 8 },
  monthLabelSmall: { fontSize: 16, fontWeight: '600', color: '#1a1919' },
  radioCircleOuterSmall: { width: 16, height: 16, borderWidth: 1.5, borderRadius: 8, borderColor: NAVY, justifyContent: "center", alignItems: "center" },
  radioCircleInnerSmall: { width: 8, height: 8, borderRadius: 4, backgroundColor: NAVY },
  badgeNavy: { backgroundColor: NAVY, paddingHorizontal: 22, justifyContent: 'center', borderRadius: 10 },
  btnPrimaryNavy: { 
    backgroundColor: NAVY, 
    borderRadius: 12, 
    width: '100%', 
    maxWidth: 200,
    marginTop: 12, 
    alignSelf: 'flex-start', 
    height: 55, 
    justifyContent: 'center',
    paddingHorizontal: 15
  },
  btnInnerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  calendarContainer: { backgroundColor: '#fff', borderRadius: 20, padding: 15, width: 330 },
  alertCard: { backgroundColor: '#fff', width: 300, padding: 25, borderRadius: 8, alignItems: 'center' },
  alertTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 20, textAlign: 'center' },
  alertBtn: { backgroundColor: NAVY, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 4 },
  alertBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13, textAlign: 'center' },
  imageMatchedCard: { backgroundColor: '#fff', width: 440, paddingVertical: 35, paddingHorizontal: 22, borderRadius: 12, alignItems: 'center' },
  imageMatchedText: { fontSize: 20, fontWeight: '500', color: '#000', textAlign: 'center', marginBottom: 30, lineHeight: 26 },
  imageMatchedBtn: { backgroundColor: NAVY, paddingHorizontal: 30, paddingVertical: 13, borderRadius: 8 },
  imageMatchedBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  toggleBarContainerbuyOnce: { 
    flexDirection: 'row', backgroundColor: BEIGE, height: 60, borderRadius: 15, padding: 6, marginBottom: 30, borderWidth: 1, borderColor: '#e0dec0', justifyContent: 'center'
  },
  totalContainer: { marginTop: 20, marginBottom: 5 },
  totalText: { fontSize: 20, fontWeight: '700', color: '#000' },
});











// import { MaterialCommunityIcons } from "@expo/vector-icons";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { useEffect, useMemo, useState } from "react";
// import {
//   ActivityIndicator,
//   Image,
//   Modal,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   useWindowDimensions
// } from "react-native";
// import { Calendar } from 'react-native-calendars';
// import { addToCartApi } from "../services/api";

// import { useAuth } from '../../context/AuthContext';
// import LogoLoader from "../components/LogoLoader";
// import SootheHeader from '../components/SootheHeader';
// import MenuOverlay from '../menu/MenuOverlay';

// const NAVY = "#001F54";
// const BEIGE = "#F2EFE1";
// const LIGHT_BORDER = "#D1D1D1";

// export default function SubscribePage() {
//   const params = useLocalSearchParams();
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const { user, isLoading } = useAuth();
//   const isVerySmall = width <= 360; // Already defined in your code

//   const isMobile = width < 768;
//   const isLarge = width >= 1024;

//   const parseSafeJson = (text) => {
//     try {
//       const jsonStart = text.indexOf('{');
//       if (jsonStart === -1) return null;
//       return JSON.parse(text.substring(jsonStart));
//     } catch (e) {
//       return null;
//     }
//   };

//   useEffect(() => {
//     // Only redirect if auth is done loading AND there's no user
//     if (!isLoading && !user) {
//       const timeout = setTimeout(() => {
//         router.replace('/signin');
//       }, 0);
//       return () => clearTimeout(timeout);
//     }
//   }, [user, isLoading]); // Add isLoading to dependencies


//   const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/';

//   const todayString = useMemo(() => new Date().toISOString().split('T')[0], []);
//   const tomorrowString = useMemo(() => {
//     const d = new Date();
//     d.setDate(d.getDate() + 1);
//     return d.toISOString().split('T')[0];
//   }, []);

//   const isSubscriptionProduct = useMemo(() => {
//     return params.name?.toLowerCase().includes("milk") || false;
//   }, [params.name]);

//   const passedPrice = useMemo(() => {
//     if (!params.price) return 0;
//     return parseFloat(String(params.price).replace(/[₹,\s]/g, '')) || 0;
//   }, [params.price]);

//   const [loading, setLoading] = useState(true);
//   const [addingToCart, setAddingToCart] = useState(false);
//   const [unitPrice, setUnitPrice] = useState(passedPrice); 
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [productOptionId, setProductOptionId] = useState(null);
//   const [selectedOptionValueId, setSelectedOptionValueId] = useState(null);

//   const [dailyQty, setDailyQty] = useState(1);
//   const [dailyQtyDay2, setDailyQtyDay2] = useState(1);
//   const [mode, setMode] = useState("subscribe"); 
//   const [deliveryType, setDeliveryType] = useState("daily");
//   const [startDate, setStartDate] = useState(null);
//   const [showPicker, setShowPicker] = useState(false);
//   const [endMonths, setEndMonths] = useState(1);
//   const [showAlert, setShowAlert] = useState(false);
//   const [showDuplicateAlert, setShowDuplicateAlert] = useState(false); 
//   const [cartItems, setCartItems] = useState([]); 

//   const [buyOnceQty, setBuyOnceQty] = useState(1);

//   useEffect(() => {
//     if (mode === "trial") {
//       setDeliveryType("daily");
//     }
//   }, [mode]);

//   useEffect(() => {
//     const fetchCartData = async () => {
//       if (user?.customer_id) {
//         try {
//           const response = await fetch(`${BASE_URL}cart.list`, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ customer_id: user.customer_id }),
//           });
//           const text = await response.text();
//           const json = parseSafeJson(text);
//           if (json?.success === 1 && json.data) {
//             const items = json.data.cart || json.data;
//             setCartItems(Array.isArray(items) ? items : []);
//           }
//         } catch (e) {
//           console.error("Error fetching cart:", e);
//         }
//       }
//     };
//     fetchCartData();
//   }, [user]);

//   const getDeliveryTitle = () => {
//     if (deliveryType === "daily") return "Daily Delivery";
//     if (deliveryType === "alternate") return "Alternate Days Delivery";
//     if (deliveryType === "varying") return "Varying Delivery";
//     return "";
//   };

//   const getDeliveryDescription = () => {
//     if (deliveryType === "daily") return "Fixed quantity is delivered on everydays.";
//     if (deliveryType === "alternate") return "Fixed quantity is delivered on alternate days.";
//     if (deliveryType === "varying") return "Varying quantities are repeated every 2 days.\nE.g. 1 bottle today, 2 bottles tomorrow, 1 bottle days after tomorrow, followed by 2 bottles again and so on.";
//     return "";
//   };

//   const markedDates = useMemo(() => {
//     let marks = { [todayString]: { disabled: true, disableTouchEvent: true, textColor: '#D3D3D3' } };
//     if (startDate) {
//       const s = startDate.toISOString().split('T')[0];
//       marks[s] = { selected: true, selectedColor: NAVY, selectedTextColor: '#ffffff' };
//     }
//     return marks;
//   }, [startDate, todayString]);

//   useEffect(() => {
//     const fetchProductDetails = async () => {
//       const productId = params.product_id;
//       if (!productId || !user) { setLoading(false); return; }
//       try {
//         const res = await fetch(`${BASE_URL}product_detail&product_id=${productId}&currency=INR&lang=en`);
//         const text = await res.text();
//         const json = parseSafeJson(text);
//         if (json?.success === 1 && json.data?.[0]) {
//           const item = json.data[0];
//           setUnitPrice(parseFloat(item.actual_price) || passedPrice);
//           item.options?.forEach((optGroup) => {
//             setProductOptionId(optGroup.product_option_id);
//             optGroup.product_option_value?.forEach((val) => {
//               if (params.volume && val.name.toLowerCase().trim() === params.volume.toLowerCase().trim()) {
//                 setSelectedOptionValueId(val.product_option_value_id);
//               }
//             });
//           });
//         }
//       } catch (e) { console.error(e); } finally { setLoading(false); }
//     };
//     fetchProductDetails();
//   }, [params.product_id, params.volume, passedPrice, user]);

//   const calculation = useMemo(() => {
//     if (!isSubscriptionProduct) {
//       return { totalCost: buyOnceQty * unitPrice, totalQuantity: buyOnceQty };
//     }
//     const totalDays = mode === "trial" ? 7 : Number(endMonths) * 30; 
//     let runningQty = 0;
//     for (let i = 0; i < totalDays; i++) {
//       if (deliveryType === "daily") runningQty += dailyQty;
//       else if (deliveryType === "alternate") { if (i % 2 === 0) runningQty += dailyQty; }
//       else if (deliveryType === "varying") runningQty += i % 2 === 0 ? dailyQty : dailyQtyDay2;
//     }
//     return { totalCost: runningQty * unitPrice, totalQuantity: runningQty };
//   }, [endMonths, deliveryType, dailyQty, dailyQtyDay2, unitPrice, mode, buyOnceQty, isSubscriptionProduct]);

//   const checkProductExists = () => {
//     if (!Array.isArray(cartItems) || cartItems.length === 0) return false;
//     return cartItems.some(item => {
//       const currentName = params.name?.toLowerCase().trim().split('(')[0].trim();
//       const cartName = item.name?.toLowerCase().trim().split('(')[0].trim();
//       return currentName === cartName;
//     });
//   };

//   const handleSave = async () => {
//     if (isSubscriptionProduct && !startDate) { 
//       setShowAlert(true); 
//       return; 
//     }

//     if (checkProductExists()) {
//       setShowDuplicateAlert(true);
//       return;
//     }

//     // GET CUSTOMER ID DYNAMICALLY FROM USER CONTEXT
//     const activeCustomerId = user?.customer_id || user?.user_id;

//     if (!activeCustomerId) {
//       Alert.alert("Error", "User session not found. Please sign in again.");
//       router.replace('/signin');
//       return;
//     }

//     setAddingToCart(true);
//     try {
//       let result;
//       if (isSubscriptionProduct) {
//         result = await addToCartApi({
//           cart_id: params.cart_id,
//           customerId: activeCustomerId, // Used Dynamic ID
//           productId: params.product_id,
//           quantity: calculation.totalQuantity,
//           productOptionId,
//           optionValueId: selectedOptionValueId,
//           deliveryType,
//           subscriptionValue: deliveryType === "varying" ? `${dailyQty},${dailyQtyDay2}` : dailyQty.toString(),
//           startDate, 
//           durationMonths: mode === "trial" ? "0.25" : endMonths,
//           subscriptionPlanId: deliveryType === "varying" ? "2" : deliveryType === "alternate" ? "3" : "1",
//           deliveryTime: "12:30", 
//           is_trial: mode === "trial" ? "1" : "0"
//         });
//       } else {
//         const buyOncePayload = {
//           customer_id: activeCustomerId, // Used Dynamic ID
//           cart: [{
//             product_id: params.product_id,
//             quantity: buyOnceQty,
//             option: productOptionId && selectedOptionValueId ? { [productOptionId]: selectedOptionValueId } : {}
//           }]
//         };
//         result = await addToCartApi(buyOncePayload);
//       }
//       if (result?.success == 1) router.replace("/cart");
//     } catch (e) { console.error(e); } finally { setAddingToCart(false); }
//   };

//   return (
//     <View style={styles.root}>
//       <LogoLoader visible={loading} message="Loading..." />

//       <ScrollView contentContainerStyle={[styles.scrollContent, loading && { opacity: 0.3 }]}>
//         <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />

//         <View style={[
//           styles.mainCard, 
//           isMobile && { width: '92%', padding: 25, marginTop: 20 },
//           !isMobile && !isLarge && { width: '80%' }
//         ]}>
//           <View style={styles.headerRow}>
//             <View style={styles.imageCircle}>
//               <Image source={{ uri: params.image }} style={styles.cardImage} resizeMode="contain" />
//             </View>
//             <View style={styles.headerTextCol}>
//               <Text style={styles.cardTitle}>{params.name}</Text>
//               <Text style={styles.cardPrice}>Price: ₹{unitPrice.toFixed(0)}</Text>
//               <Text style={styles.cardVolume}>{params.volume || ""}</Text>
//             </View>
//           </View>

//           <View style={styles.hr} />

//           {!isSubscriptionProduct ? (
//             <View>
//               <View style={styles.toggleBarContainerbuyOnce}>
//                 <View style={styles.badgeNavy}>
//                   <Text style={badgeStyles.badgeText}>BUY ONCE</Text>
//                 </View>
//               </View>

//               <View style={styles.rowBetween}>
//                 <Text style={styles.labelSection}>Quantity</Text>
//                 <View style={styles.inputRightWrap}>
//                     <View style={[
//   styles.qtyPickerSimple, 
//   isVerySmall && { 
//     minWidth: 90,  // Even smaller on very small screens
//     maxWidth: 180,
//     height: 44,    // Slightly shorter
//   }
// ]}>
//   <TouchableOpacity 
//     onPress={() => setBuyOnceQty(Math.max(1, buyOnceQty - 1))} 
//     style={[styles.qtyAction, isVerySmall && { width: 35 }]}
//   >
//     <Text style={[styles.qtySymbol, isVerySmall && { fontSize: 18 }]}>−</Text>
//   </TouchableOpacity>
  
//   <Text style={[styles.qtyNumberCenter, isVerySmall && { fontSize: 15, width: 40 }]}>{buyOnceQty}</Text>
  
//   <TouchableOpacity 
//     onPress={() => setBuyOnceQty(buyOnceQty + 1)} 
//     style={[styles.qtyAction, isVerySmall && { width: 35 }]}
//   >
//     <Text style={[styles.qtySymbol, isVerySmall && { fontSize: 18 }]}>+</Text>
//   </TouchableOpacity>
// </View>
//                 </View>
//               </View>
              
//               <View style={styles.hrThin} />
//             </View>
//           ) : (
//             <View>
//               <View style={styles.toggleBarContainer}>
//                 <TouchableOpacity 
//                   style={[
//                     styles.toggleActionBtn, 
//                     mode === "subscribe" && styles.toggleActionActive,
//                     isLarge ? { width: 160 } : { flex: 1 }
//                   ]} 
//                   onPress={() => setMode("subscribe")}
//                 >
//                   <Text style={[styles.toggleActionText, mode === "subscribe" && styles.toggleActionTextActive]}>SUBSCRIBE</Text>
//                 </TouchableOpacity>

//                 <TouchableOpacity 
//                   style={[
//                     styles.toggleActionBtn, 
//                     mode === "trial" && styles.toggleActionActive,
//                     isLarge ? { width: 160 } : { flex: 1 }
//                   ]} 
//                   onPress={() => setMode("trial")}
//                 >
//                   <Text style={[styles.toggleActionText, mode === "trial" && styles.toggleActionTextActive]}>TRIAL FOR 7 DAY</Text>
//                 </TouchableOpacity>
//               </View>

//               {mode === "subscribe" && (
//                 <View style={[styles.radioGroupRow, isMobile && { flexWrap: 'wrap' }]}>
//                   {["daily", "alternate", "varying"].map((type) => (
//                     <TouchableOpacity key={type} style={styles.radioItem} onPress={() => setDeliveryType(type)}>
//                       <View style={styles.radioCircleOuter}>
//                         {deliveryType === type && <View style={styles.radioCircleInner} />}
//                       </View>
//                       <Text style={styles.radioLabelText}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               <View style={styles.descriptionBox}>
//                 <Text style={styles.deliveryHeading}>{getDeliveryTitle()}</Text>
//                 <Text style={styles.deliverySubtext}>{getDeliveryDescription()}</Text>
//               </View>

//               <View style={styles.rowBetween}>
//                 <Text style={styles.labelSection}>Quantity</Text>
//                 <View style={styles.inputRightWrap}>
//                   <View style={styles.qtyPickerBordered}>
//                     <TouchableOpacity onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} style={styles.qtyAction}><Text style={styles.qtySymbol}>−</Text></TouchableOpacity>
//                     <Text style={styles.qtyNumberCenter}>{dailyQty}</Text>
//                     <TouchableOpacity onPress={() => setDailyQty(dailyQty + 1)} style={styles.qtyAction}><Text style={styles.qtySymbol}>+</Text></TouchableOpacity>
//                   </View>
//                 </View>
//               </View>

//               <View style={styles.rowBetween}>
//                 <Text style={styles.labelSection}>Select Start Date</Text>
//                 <View style={styles.inputRightWrap}>
//   <TouchableOpacity 
//     style={[
//       styles.datePickerInput, 
//       isVerySmall && { 
//         minWidth: 140, // Smaller minimum width
//         width: '100%', // Use full available width
//         paddingHorizontal: 10, // Less padding
//       }
//     ]} 
//     onPress={() => setShowPicker(true)}
//   >
//     <Text style={[
//       styles.dateTextPlaceholder, 
//       isVerySmall && { 
//         fontSize: 14, // Smaller font
//         flexShrink: 1,
//         flexWrap: 'wrap',
//       }
//     ]}>
//       {startDate ? startDate.toLocaleDateString("en-GB") : "Select Start Date"}
//     </Text>
//   </TouchableOpacity>
// </View>
//               </View>

//               {mode === "subscribe" && (
//                 <View style={{marginTop: 15}}>
//                   <Text style={styles.labelSection}>Select End Date</Text>
//                   <View style={[styles.monthsRowSingle, isMobile && { flexDirection: 'column' }]}>
//                     {[1, 3, 6, 12].map((m) => (
//                       <TouchableOpacity key={m} style={[styles.monthBoxSmall, isMobile && { width: '100%' }]} onPress={() => { if (startDate) setEndMonths(m); else setShowAlert(true); }}>
//                         <View style={styles.radioCircleOuterSmall}>
//                           {endMonths === m && <View style={styles.radioCircleInnerSmall} />}
//                         </View>
//                         <Text style={styles.monthLabelSmall}>{m} Month</Text>
//                       </TouchableOpacity>
//                     ))}
//                   </View>
//                 </View>
//               )}

//               {startDate && (
//                 <View style={styles.totalContainer}>
//                   <Text style={styles.totalText}>Total: ₹{calculation.totalCost.toFixed(0)}</Text>
//                 </View>
//               )}

//               <View style={styles.hrThin} />
//             </View>
//           )}

//           <TouchableOpacity style={styles.btnPrimaryNavy} onPress={handleSave}>
//             {addingToCart ? <ActivityIndicator color="#fff" /> : (
//               <View style={styles.btnInnerContent}>
//                 <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#fff" />
//                 <Text style={styles.btnPrimaryText}> ADD ITEM</Text>
//               </View>
//             )}
//           </TouchableOpacity>
//         </View>
//       </ScrollView>

//       {/* MODALS REMAIN UNCHANGED */}
//       <Modal visible={showAlert} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//             <View style={styles.alertCard}>
//                 <Text style={styles.alertTitle}>Please select start date</Text>
//                 <TouchableOpacity style={styles.alertBtn} onPress={() => setShowAlert(false)}>
//                     <Text style={styles.alertBtnText}>OK, GOT IT</Text>
//                 </TouchableOpacity>
//             </View>
//         </View>
//       </Modal>

//       <Modal visible={showDuplicateAlert} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.imageMatchedCard}>
//             <Text style={styles.imageMatchedText}>This product is already in your cart. You cannot add it again.</Text>
//             <TouchableOpacity style={styles.imageMatchedBtn} onPress={() => setShowDuplicateAlert(false)}>
//               <Text style={styles.imageMatchedBtnText}>OK, GOT IT</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       <Modal visible={showPicker} transparent animationType="fade">
//         <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPicker(false)}>
//           <View style={styles.calendarContainer}>
//             <Calendar minDate={tomorrowString} onDayPress={(day) => { setStartDate(new Date(day.dateString)); setShowPicker(false); }} markedDates={markedDates} theme={{ selectedDayBackgroundColor: NAVY, todayTextColor: NAVY, arrowColor: NAVY }} />
//           </View>
//         </TouchableOpacity>
//       </Modal>

//       <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
//     </View>
//   );
// }

// // Added back style constants for badge logic if needed

// // Separate style to avoid badge conflict
// const badgeStyles = StyleSheet.create({
//     badgeText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
// });

// const styles = StyleSheet.create({
//   root: { flex: 1, backgroundColor: "#fff" },
//   scrollContent: { alignItems: "center", paddingBottom: 90 },
//   mainCard: { 
//     width: 600, 
//     borderRadius: 40,
//     borderWidth: 1, 
//     borderColor: '#a3a3a3', 
//     padding: 32, 
//     backgroundColor: '#fff', 
    
//   },
//   headerRow: { flexDirection: "row", alignItems: 'center', gap: 30 },
//   imageCircle: { width: 115, height: 115, borderRadius: 57, borderWidth: 1, borderColor: '#aeaeae', justifyContent: "center", alignItems: "center" },
//   cardImage: { width: 75, height: 90 },
//   headerTextCol: { flex: 1 },
//   cardTitle: { fontSize: 30, fontWeight: "700", color: '#000' },
//   cardPrice: { fontSize: 22, color: '#333', marginTop: 4, fontWeight: '500' },
//   cardVolume: { fontSize: 17, color: "#888" },
//   hr: { height: 1, backgroundColor: "#aeaeae", marginVertical: 30 },
//   hrThin: { height: 1, backgroundColor: "#aeaeae", marginTop: 30, marginBottom: 15 },
//   rowBetween: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
//   labelSection: { fontSize: 20, fontWeight: "500", color: '#131313' },
//   inputRightWrap: {
//     marginLeft: 40, // Increased gap
//     alignSelf: 'flex-start'
//   },
// qtyPickerSimple: { 
//     flexDirection: "row", 
//     borderWidth: 1, 
//     borderColor: LIGHT_BORDER, 
//     borderRadius: 12, 
//     height: 48, 
//     minWidth: 120,    // Allows it to be smaller than 180 on tiny screens
//     maxWidth: 240,
//     minHeight: 48,    // Ensures minimum height is respected
//     flex: 1,          // Allows it to fit within the available space
//     alignItems: 'center' 
//   },  qtyAction: { width: 42, alignItems: "center", justifyContent: "center" },
//   qtySymbol: { fontSize: 20, fontWeight: "600", color: "#000" },
//   qtyNumberCenter: { width: 45, textAlign: "center", fontSize: 16, fontWeight: "600", color: "#000" },  
//   toggleBarContainer: { 
//     flexDirection: 'row', backgroundColor: BEIGE, minHeight: 55, borderRadius: 15, padding: 6, marginBottom: 28, borderWidth: 1, borderColor: '#aeaeae', justifyContent: 'center', alignItems: 'center', gap: 10
//   },
//   toggleActionBtn: { justifyContent: 'center', alignItems: 'center', borderRadius: 10, height: 42 },
//   toggleActionActive: { backgroundColor: NAVY },
//   toggleActionText: { fontWeight: '600', color: '#000000', fontSize: 14 },
//   toggleActionTextActive: { color: '#fff' },
//   radioGroupRow: { flexDirection: "row", gap: 18, marginBottom: 24 },
//   radioItem: { flexDirection: "row", alignItems: "center", gap: 8 },
//   radioCircleOuter: { width: 22, height: 22, borderWidth: 2, borderRadius: 11, borderColor: NAVY, justifyContent: "center", alignItems: "center" },
//   radioCircleInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: NAVY },
//   radioLabelText: { fontSize: 14, fontWeight: '300' },
//   descriptionBox: { marginBottom: 28 },
//   deliveryHeading: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
//   deliverySubtext: { fontSize: 18, color: '#1d1d1d', lineHeight: 20,fontWeight: '400' },
//   qtyPickerBordered: {
//     flexDirection: "row", borderWidth: 1, borderColor: LIGHT_BORDER, borderRadius: 10, height: 44, alignItems: "center", overflow: "hidden", backgroundColor: "#fff", width: 130  
//   },
  
//   datePickerInput: {
//     borderWidth: 1, 
//     borderColor: LIGHT_BORDER, 
//     height: 44, 
//     borderRadius: 10, 
//     paddingHorizontal: 14, 
//     justifyContent: "center", 
//     backgroundColor: "#fff", 
//     width: 180, // Keep default width
//     flexShrink: 1, // ADDED: Allow shrinking
//     minWidth: 150, // ADDED: Minimum width
//     maxWidth: 200, // ADDED: Maximum width
//   },
//   dateTextPlaceholder: { fontSize: 15, color: "#777" },
//   monthsRowSingle: { flexDirection: 'row', justifyContent: 'center', marginTop: 18, gap: 4 },
//   monthBoxSmall: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#ffffffff', borderRadius: 10, justifyContent: 'center', marginBottom: 8 },
//   monthLabelSmall: { fontSize: 16, fontWeight: '600', color: '#1a1919' },
//   radioCircleOuterSmall: { width: 16, height: 16, borderWidth: 1.5, borderRadius: 8, borderColor: NAVY, justifyContent: "center", alignItems: "center" },
//   radioCircleInnerSmall: { width: 8, height: 8, borderRadius: 4, backgroundColor: NAVY },
//   badgeNavy: { backgroundColor: NAVY, paddingHorizontal: 22, justifyContent: 'center', borderRadius: 10 },
//   btnPrimaryNavy: { 
//     backgroundColor: NAVY, paddingVertical: 16, borderRadius: 12, width: 180, marginTop: 12, 
//     alignSelf: 'flex-start', height:40, justifyContent:'center' // Move button to the left
//   },
//   btnInnerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
//   btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 16, },
//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
//   calendarContainer: { backgroundColor: '#fff', borderRadius: 20, padding: 15, width: 330 },
//   alertCard: { backgroundColor: '#fff', width: 300, padding: 25, borderRadius: 8, alignItems: 'center' },
//   alertTitle: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 20, textAlign: 'center' },
//   alertBtn: { backgroundColor: NAVY, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 4 },
//   alertBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13, textAlign: 'center' },
//   imageMatchedCard: { backgroundColor: '#fff', width: 440, paddingVertical: 35, paddingHorizontal: 22, borderRadius: 12, alignItems: 'center' },
//   imageMatchedText: { fontSize: 20, fontWeight: '500', color: '#000', textAlign: 'center', marginBottom: 30, lineHeight: 26 },
//   imageMatchedBtn: { backgroundColor: NAVY, paddingHorizontal: 30, paddingVertical: 13, borderRadius: 8 },
//   imageMatchedBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
//   toggleBarContainerbuyOnce: { 
//     flexDirection: 'row', backgroundColor: BEIGE, height: 60, borderRadius: 15, padding: 6, marginBottom: 30, borderWidth: 1, borderColor: '#e0dec0', justifyContent: 'center'
//   },
//   totalContainer: { marginTop: 20, marginBottom: 5 },
//   totalText: { fontSize: 20, fontWeight: '700', color: '#000' },
// });