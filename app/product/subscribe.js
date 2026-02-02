import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { addToCartApi } from "../services/api";

// Project Component Imports
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';

export default function SubscribePage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const dateInputRef = useRef(null);

  // Configuration
  const CUSTOMER_ID = "216";
  const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/';

  // Check if product uses subscription logic (e.g., Milk) or Buy Once logic (e.g., Wheat)
  const isSubscriptionProduct = params.name?.toLowerCase().includes("milk");

  // --- 1. DYNAMIC PARAMETER PARSING ---
  const passedPrice = useMemo(() => {
    if (!params.price) return 0;
    return parseFloat(String(params.price).replace(/[₹,\s]/g, '')) || 0;
  }, [params.price]);

  // --- 2. SHARED STATES ---
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [unitPrice, setUnitPrice] = useState(passedPrice);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [productOptionId, setProductOptionId] = useState(null);
  const [selectedOptionValueId, setSelectedOptionValueId] = useState(null);

  // --- 3. SUBSCRIPTION STATES (Milk) ---
  const [dailyQty, setDailyQty] = useState(1);
  const [dailyQtyDay2, setDailyQtyDay2] = useState(1);
  const [mode, setMode] = useState("subscribe");
  const [deliveryType, setDeliveryType] = useState("daily");
  const [startDate, setStartDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [endMonths, setEndMonths] = useState(1);

  // --- 4. BUY ONCE STATES (Wheat/Others) ---
  const [buyOnceQty, setBuyOnceQty] = useState(1);

  // --- 5. DATA SYNC & API FETCH ---
  useEffect(() => {
    if (passedPrice > 0) setUnitPrice(passedPrice);
    
    // Handle Modify Mode Pre-fill (Subscription only)
    if (isSubscriptionProduct && params.isModify === "true") {
      setDeliveryType(params.deliveryType || "daily");
      if (params.subscription_value?.includes(',')) {
        const parts = params.subscription_value.split(',');
        setDailyQty(parseInt(parts[0]) || 1);
        setDailyQtyDay2(parseInt(parts[1]) || 1);
      }
      if (params.startDate) {
        const [d, m, y] = params.startDate.split('-').map(Number);
        setStartDate(new Date(y, m - 1, d));
      }
    }
  }, [passedPrice, params.cart_id]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      const productId = params.product_id;
      if (!productId) { setLoading(false); return; }
      try {
        const url = `${BASE_URL}product_detail&product_id=${productId}&currency=INR&lang=en`;
        const res = await fetch(url);
        const json = await res.json();
        if (json.success === 1 && json.data?.[0]) {
          const item = json.data[0];
          setProduct(item);
          if (unitPrice === 0) setUnitPrice(parseFloat(item.actual_price) || 0);

          // Map Option IDs for the Payload (Required for both types)
          const targetVolume = params.volume || "";
          item.options?.forEach((optGroup) => {
            setProductOptionId(optGroup.product_option_id);
            optGroup.product_option_value?.forEach((val) => {
              if (targetVolume && val.name.toLowerCase().trim() === targetVolume.toLowerCase().trim()) {
                setSelectedOptionValueId(val.product_option_value_id);
              }
            });
          });
        }
      } catch (e) { console.error("API Error:", e); } finally { setLoading(false); }
    };
    fetchProductDetails();
  }, [params.product_id, params.volume]);

  // --- 6. CALCULATION ENGINE (Subscription) ---
  const calculation = useMemo(() => {
    if (!startDate) return { endDate: "—", totalCost: 0, totalQuantity: 0 };
    let start = new Date(startDate);
    let end = new Date(start);
    if (mode === "trial") { end.setDate(start.getDate() + 6); } 
    else { end.setMonth(start.getMonth() + Number(endMonths)); end.setDate(end.getDate() - 1); }

    let runningQty = 0;
    let tempDate = new Date(start);
    let dayIdx = 0;
    while (tempDate <= end) {
      if (deliveryType === "daily") runningQty += dailyQty;
      else if (deliveryType === "alternate") { if (dayIdx % 2 === 0) runningQty += dailyQty; }
      else if (deliveryType === "varying") { runningQty += (dayIdx % 2 === 0 ? dailyQty : dailyQtyDay2); }
      tempDate.setDate(tempDate.getDate() + 1);
      dayIdx++;
    }
    return { totalCost: runningQty * unitPrice, totalQuantity: runningQty };
  }, [startDate, endMonths, deliveryType, dailyQty, dailyQtyDay2, unitPrice, mode]);

  // --- 7. SAVE HANDLERS ---
  const handleSave = async () => {
    setAddingToCart(true);
    try {
      let result;
      if (isSubscriptionProduct) {
        if (!startDate) { Alert.alert("Error", "Select start date"); setAddingToCart(false); return; }
        // Subscription Payload
        result = await addToCartApi({
          cart_id: params.cart_id,
          customerId: CUSTOMER_ID,
          productId: params.product_id,
          quantity: calculation.totalQuantity,
          productOptionId,
          optionValueId: selectedOptionValueId,
          deliveryType,
          subscriptionValue: deliveryType === "varying" ? `${dailyQty},${dailyQtyDay2}` : dailyQty.toString(),
          startDate,
          durationMonths: endMonths,
          subscriptionPlanId: deliveryType === "varying" ? "2" : (deliveryType === "alternate" ? "3" : "1"),
          deliveryTime: "12:30"
        });
      } else {
        // Buy Once Payload (Wheat Style)
        const buyOncePayload = {
          customer_id: CUSTOMER_ID,
          cart: [{
            product_id: params.product_id,
            quantity: buyOnceQty,
            option: { [productOptionId]: selectedOptionValueId }
          }]
        };
        result = await addToCartApi(buyOncePayload);
      }

      if (result?.success == 1) router.replace('/cart');
      else Alert.alert("Error", result?.message || "Failed to add to cart");
    } catch (e) { Alert.alert("Error", "Network error"); } 
    finally { setAddingToCart(false); }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#08245c" /></View>;

  // ================= RENDER BUY ONCE UI (Wheat) =================
  if (!isSubscriptionProduct) {
    return (
      <View style={styles.root}>
        <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 60 }}>
          <SootheHeader title="Buy Item" onMenuPress={() => setIsMenuOpen(true)} />
          <View style={[styles.card, isMobile && styles.cardMobile]}>
            <View style={styles.headerRow}>
              <View style={styles.imageCircle}>
                <Image source={{ uri: params.image }} style={styles.image} resizeMode="contain" />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.title}>{params.name}</Text>
                <Text style={styles.price}>Price: ₹{unitPrice.toFixed(2)}</Text>
                <Text style={styles.unit}>{params.volume || "1 Unit"}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.buyOnceBanner}>
              <Text style={styles.buyOnceBannerText}>BUY ONCE</Text>
            </View>

            <View style={[styles.inlineRow, { marginTop: 40 }]}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.qtyBox}>
                <TouchableOpacity onPress={() => setBuyOnceQty(Math.max(1, buyOnceQty - 1))} style={styles.qtySide}><Text style={styles.qtyBtn}>−</Text></TouchableOpacity>
                <Text style={styles.qtyVal}>{buyOnceQty}</Text>
                <TouchableOpacity onPress={() => setBuyOnceQty(buyOnceQty + 1)} style={styles.qtySide}><Text style={styles.qtyBtn}>+</Text></TouchableOpacity>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryContainer}>
               <Text style={styles.summaryProduct}>{params.name} ({params.volume || "1 Unit"})</Text>
               <Text style={styles.summaryMath}>{unitPrice.toFixed(2)} x {buyOnceQty}</Text>
               <Text style={styles.summaryTotal}>Total: {(unitPrice * buyOnceQty).toFixed(2)}</Text>
            </View>

            <TouchableOpacity style={styles.addBtn} onPress={handleSave}>
              {addingToCart ? <ActivityIndicator color="#fff" /> : <Text style={styles.addText}>⊕ ADD ITEM</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
        <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      </View>
    );
  }

  // ================= RENDER SUBSCRIPTION UI (Milk) =================
  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 60 }}>
        <SootheHeader title={params.isModify === "true" ? "Edit Subscription" : "Subscribe Product"} onMenuPress={() => setIsMenuOpen(true)} />
        <View style={[styles.card, isMobile && styles.cardMobile]}>
          <View style={styles.headerRow}>
            <View style={styles.imageCircle}>
              <Image source={{ uri: params.image }} style={styles.image} resizeMode="contain" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.title}>{params.name}</Text>
              <Text style={styles.price}>Price: ₹{unitPrice.toFixed(0)}</Text>
              <Text style={styles.unit}>{params.volume || "1 Unit"}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.modeContainer}>
            <TouchableOpacity style={[styles.modeBtn, mode === "subscribe" && styles.modeBtnActive]} onPress={() => setMode("subscribe")}>
              <Text style={[styles.modeText, mode === "subscribe" && styles.modeTextActive]}>SUBSCRIBE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modeBtn, mode === "trial" && styles.modeBtnActive]} onPress={() => setMode("trial")}>
              <Text style={[styles.modeText, mode === "trial" && styles.modeTextActive]}>TRIAL FOR 7 DAYS</Text>
            </TouchableOpacity>
          </View>

          {mode === "subscribe" && (
            <View style={styles.radioRow}>
              {["Daily", "Alternate", "Varying"].map((type) => (
                <TouchableOpacity key={type} style={styles.radioItem} onPress={() => setDeliveryType(type.toLowerCase())}>
                  <View style={[styles.radioOuter, deliveryType === type.toLowerCase() && styles.radioOuterActive]}>
                    {deliveryType === type.toLowerCase() && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {mode === "subscribe" && (
             <View style={[styles.inlineRow, { marginBottom: 30 }]}>
                <Text style={styles.sectionTitle}>Duration</Text>
                <View style={styles.durationRow}>
                  {[1, 2, 3].map((m) => (
                    <TouchableOpacity key={m} style={[styles.durationBtn, endMonths === m && styles.durationBtnActive]} onPress={() => setEndMonths(m)}>
                      <Text style={[styles.durationText, endMonths === m && styles.durationTextActive]}>{m} Month</Text>
                    </TouchableOpacity>
                  ))}
                </View>
             </View>
          )}

          {deliveryType === "varying" && mode === "subscribe" ? (
            <View style={{ gap: 20 }}>
              <View style={styles.inlineRow}>
                <Text style={styles.sectionTitle}>Day 1 Qty</Text>
                <View style={styles.qtyBox}>
                  <TouchableOpacity onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} style={styles.qtySide}><Text style={styles.qtyBtn}>−</Text></TouchableOpacity>
                  <Text style={styles.qtyVal}>{dailyQty}</Text>
                  <TouchableOpacity onPress={() => setDailyQty(dailyQty + 1)} style={styles.qtySide}><Text style={styles.qtyBtn}>+</Text></TouchableOpacity>
                </View>
              </View>
              <View style={styles.inlineRow}>
                <Text style={styles.sectionTitle}>Day 2 Qty</Text>
                <View style={styles.qtyBox}>
                  <TouchableOpacity onPress={() => setDailyQtyDay2(Math.max(0, dailyQtyDay2 - 1))} style={styles.qtySide}><Text style={styles.qtyBtn}>−</Text></TouchableOpacity>
                  <Text style={styles.qtyVal}>{dailyQtyDay2}</Text>
                  <TouchableOpacity onPress={() => setDailyQtyDay2(dailyQtyDay2 + 1)} style={styles.qtySide}><Text style={styles.qtyBtn}>+</Text></TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.inlineRow}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.qtyBox}>
                <TouchableOpacity onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} style={styles.qtySide}><Text style={styles.qtyBtn}>−</Text></TouchableOpacity>
                <Text style={styles.qtyVal}>{dailyQty}</Text>
                <TouchableOpacity onPress={() => setDailyQty(dailyQty + 1)} style={styles.qtySide}><Text style={styles.qtyBtn}>+</Text></TouchableOpacity>
              </View>
            </View>
          )}

          <View style={[styles.inlineRow, { marginTop: 30 }]}>
            <Text style={styles.sectionTitle}>Select Start Date</Text>
            <TouchableOpacity style={styles.dateBox} onPress={() => (Platform.OS === 'web' ? dateInputRef.current?.showPicker() : setShowPicker(true))}>
              <Text style={[styles.dateBoxText, startDate && { color: '#000' }]}>{startDate ? startDate.toLocaleDateString("en-GB") : "Select Start Date"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />
          
          <View style={styles.inlineRow}><Text style={styles.sectionTitle}>Total Quantity</Text><Text style={styles.price}>{calculation.totalQuantity} Units</Text></View>
          <View style={[styles.inlineRow, { marginTop: 10 }]}><Text style={styles.sectionTitle}>Total Cost</Text><Text style={styles.price}>₹{calculation.totalCost.toFixed(0)}</Text></View>

          <TouchableOpacity style={[styles.addBtn, { marginTop: 30 }]} onPress={handleSave}>
            {addingToCart ? <ActivityIndicator color="#fff" /> : <Text style={styles.addText}>ADD TO CART</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {Platform.OS === "web" && (
        <input type="date" ref={dateInputRef} min={new Date().toISOString().split("T")[0]} onChange={(e) => setStartDate(new Date(e.target.value))} style={{ opacity: 0, position: 'absolute', zIndex: -1 }} />
      )}
      {showPicker && Platform.OS !== "web" && (
        <DateTimePicker value={startDate || new Date()} minimumDate={new Date()} mode="date" display="calendar" onChange={(e, date) => { setShowPicker(false); if (date) setStartDate(date); }} />
      )}
      <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  card: { width: 680, borderRadius: 45, borderWidth: 1, borderColor: "#e0dec0", padding: 40, backgroundColor: '#fff', marginTop: 40 },
  cardMobile: { width: "95%", padding: 25 },
  headerRow: { flexDirection: "row", alignItems: 'center', gap: 25 },
  imageCircle: { width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderColor: '#eee', justifyContent: "center", alignItems: "center" },
  image: { width: 80, height: 100 },
  headerText: { flex: 1 },
  title: { fontSize: 34, fontWeight: "700", color: '#000' },
  price: { fontSize: 24, fontWeight: "700", color: '#000' },
  unit: { fontSize: 20, color: "#888" },
  divider: { height: 1, backgroundColor: "#ccc", marginVertical: 35 },
  
  // Buy Once Specific
  buyOnceBanner: { backgroundColor: '#f2eee1', paddingVertical: 15, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#e0dec0' },
  buyOnceBannerText: { color: '#08245c', fontWeight: '800', fontSize: 18, letterSpacing: 1 },
  summaryContainer: { marginBottom: 20 },
  summaryProduct: { fontSize: 22, fontWeight: '600', color: '#333' },
  summaryMath: { fontSize: 20, color: '#666', marginVertical: 4 },
  summaryTotal: { fontSize: 24, fontWeight: 'bold', color: '#000' },

  // Subscription Specific
  modeContainer: { flexDirection: 'row', backgroundColor: '#f2eee1', borderRadius: 15, padding: 8, marginBottom: 30 },
  modeBtn: { flex: 1, paddingVertical: 18, alignItems: 'center', borderRadius: 12 },
  modeBtnActive: { backgroundColor: '#08245c' },
  modeText: { fontWeight: '700', fontSize: 16, color: '#333' },
  modeTextActive: { color: '#fff' },
  radioRow: { flexDirection: "row", gap: 20, marginBottom: 30 },
  radioItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  radioOuter: { width: 26, height: 26, borderWidth: 2, borderRadius: 13, borderColor: '#08245c', justifyContent: "center", alignItems: "center" },
  radioOuterActive: { borderColor: "#08245c" },
  radioInner: { width: 14, height: 14, borderRadius: 7, backgroundColor: "#08245c" },
  radioLabel: { fontSize: 18, fontWeight: '600', color: '#333' },
  durationRow: { flexDirection: 'row', gap: 10 },
  durationBtn: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 10, borderWidth: 1, borderColor: '#ccc' },
  durationBtnActive: { backgroundColor: '#08245c', borderColor: '#08245c' },
  durationText: { color: '#333', fontWeight: '600' },
  durationTextActive: { color: '#fff' },

  // Shared
  inlineRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 22, fontWeight: "700", color: '#000' },
  qtyBox: { flexDirection: "row", borderWidth: 1, borderColor: "#ccc", borderRadius: 12, width: 170, height: 55, alignItems: 'center' },
  qtySide: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  qtyBtn: { fontSize: 28, fontWeight: 'bold' },
  qtyVal: { fontSize: 22, fontWeight: '700', width: 40, textAlign: 'center' },
  dateBox: { borderWidth: 1, borderColor: "#ccc", padding: 15, borderRadius: 12, minWidth: 200, alignItems: 'center' },
  dateBoxText: { color: '#999', fontSize: 18 },
  addBtn: { backgroundColor: "#08245c", paddingVertical: 20, borderRadius: 15, alignItems: 'center' },
  addText: { color: "#fff", fontWeight: "700", fontSize: 20 }
});