import AsyncStorage from "@react-native-async-storage/async-storage";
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
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';
import { modifyCartApi } from "../services/api";

export default function ModifyItemPage() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const isMobile = width < 768;
    const dateInputRef = useRef(null);
    const isLocked = useRef(false);

    // --- State Management ---
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [customerId, setCustomerId] = useState(null);

    // Product Info
    const [unitPrice, setUnitPrice] = useState(0);
    const [productOptionId, setProductOptionId] = useState(null);
    const [selectedOptionValueId, setSelectedOptionValueId] = useState(null);

    // Subscription Configuration
    const [mode, setMode] = useState("subscribe");
    const [deliveryType, setDeliveryType] = useState("daily");
    const [duration, setDuration] = useState("1 Month");
    const [dailyQty, setDailyQty] = useState(1);
    const [dailyQtyDay2, setDailyQtyDay2] = useState(1);
    const [startDate, setStartDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);

    // Initialize Data
   useEffect(() => {
    // Prevent multiple initializations if using a ref lock
    if (isLocked.current) return;

    const initializeData = async () => {
        console.log("🔄 Initializing ModifyItemPage with Params:", params);

        try {
            // 1. Get Customer ID
            const storedCustomerId = await AsyncStorage.getItem("customer_id");
            const finalCustomerId = storedCustomerId || "216"; // Ensure we have a default if needed
            setCustomerId(finalCustomerId);

            // 2. Parse Price (Handles strings like "₹120.00" or "120")
            if (params.price) {
                const cleanPrice = String(params.price).replace(/[₹,\s]/g, '');
                setUnitPrice(parseFloat(cleanPrice) || 0);
            }

            // 3. Parse Subscription Type (daily, alternate, varying)
            if (params.subscription_type) {
                setDeliveryType(params.subscription_type.toLowerCase());
            }

            // 4. Parse Subscription Values (Quantities)
            if (params.subscription_value) {
                const values = String(params.subscription_value).split(',');
                setDailyQty(Number(values[0]) || 1);
                if (values.length > 1) {
                    setDailyQtyDay2(Number(values[1]) || 1);
                }
            }

            // 5. Parse Start Date (Input: DD-MM-YYYY)
            if (params.start_date) {
                const parts = params.start_date.split('-');
                if (parts.length === 3) {
                    const [d, m, y] = parts.map(Number);
                    setStartDate(new Date(y, m - 1, d));
                }
            }

            // 6. DYNAMIC OPTION PARSING (Matches CartPage parameter name)
            // CartPage sends: current_option: JSON.stringify({"239": "66"})
            const optionSource = params.current_option || params.option_json;
            
            if (optionSource) {
                try {
                    const optionData = JSON.parse(optionSource);
                    
                    // Handle Object format: {"239": "66"}
                    if (typeof optionData === 'object' && !Array.isArray(optionData) && optionData !== null) {
                        const keys = Object.keys(optionData);
                        if (keys.length > 0) {
                            setProductOptionId(keys[0]);
                            setSelectedOptionValueId(optionData[keys[0]]);
                            console.log("✅ Dynamic Option (Object) set:", keys[0], optionData[keys[0]]);
                        }
                    } 
                    // Handle Array format: [{"product_option_id":"239", "product_option_value_id":"66"}]
                    else if (Array.isArray(optionData) && optionData.length > 0) {
                        setProductOptionId(optionData[0].product_option_id);
                        setSelectedOptionValueId(optionData[0].product_option_value_id);
                        console.log("✅ Dynamic Option (Array) set:", optionData[0]);
                    }
                } catch (e) {
                    console.error("❌ Failed to parse dynamic options:", e);
                }
            }

        } catch (error) {
            console.error("❌ Initialization Error:", error);
        } finally {
            setLoading(false);
            // Lock initialization after first successful run
            if (isLocked.current !== undefined) {
                isLocked.current = true;
            }
        }
    };

    initializeData();
}, [params.cart_id, params.current_option]); // Dependency on cart_id and the option param
    // Calculate Total Quantity and Cost
    const calculation = useMemo(() => {
        const monthsNum = parseInt(duration.split(' ')[0]) || 1;
        const totalDays = monthsNum * 30;
        let totalQuantity = 0;

        if (mode === "trial") {
            totalQuantity = 7; // Fixed 7 days for trial
        } else {
            if (deliveryType === "daily") {
                // Daily: quantity × total days
                totalQuantity = dailyQty * totalDays;
            } else if (deliveryType === "alternate") {
                // Alternate: 15 deliveries per month
                totalQuantity = 15 * dailyQty * monthsNum;
            } else if (deliveryType === "varying") {
                // Varying: Day1Qty × 15 + Day2Qty × 15 per month
                totalQuantity = (15 * dailyQty * monthsNum) + (15 * dailyQtyDay2 * monthsNum);
            }
        }

        return {
            totalQuantity: Math.floor(totalQuantity),
            totalCost: Math.floor(totalQuantity) * unitPrice
        };
    }, [dailyQty, dailyQtyDay2, deliveryType, duration, unitPrice, mode]);

    // Get delivery description
    const getDeliveryDesc = () => {
        if (deliveryType === "daily") 
            return "Fixed quantity is delivered everyday.";
        if (deliveryType === "alternate") 
            return "Fixed quantity is delivered on alternate days.";
        return "Varying quantities are repeated every 2 days.\nE.g. 1 bottle today, 2 bottles tomorrow, 1 bottle day after tomorrow, followed by 2 bottles again and so on.";
    };

    // Handle Update
    const handleUpdate = async () => {
        if (!startDate) {
            Alert.alert("Error", "Please select a start date");
            return;
        }

        if (!customerId) {
            Alert.alert("Error", "Customer ID not found. Please login again.");
            router.replace('/login');
            return;
        }

        if (!params.cart_id || params.cart_id === "undefined") {
            Alert.alert("Error", "Invalid cart item");
            return;
        }

        setUpdating(true);

        try {
            console.log("🔄 Updating cart item...");

            // Determine subscription plan ID
            let subscriptionPlanId = "1"; // Default: Daily
            if (mode === "trial") subscriptionPlanId = "4";
            else if (deliveryType === "varying") subscriptionPlanId = "2";
            else if (deliveryType === "alternate") subscriptionPlanId = "3";

            // Format subscription_value correctly
            let subscriptionValue;
            if (deliveryType === "varying") {
                subscriptionValue = `${dailyQty},${dailyQtyDay2}`; // Format: "2,1"
            } else {
                subscriptionValue = String(dailyQty); // Format: "2"
            }

            // Build option object
            const optionObj = {};
            optionObj[String(productOptionId || "239")] = String(selectedOptionValueId || "64");

            // Prepare payload for modifyCartApi
            const payload = {
                cart_id: params.cart_id,
                customerId: customerId,
                productId: params.product_id,
                quantity: calculation.totalQuantity, // Send as number
                option: optionObj,
                subscriptionPlanId: subscriptionPlanId,
                deliveryType: deliveryType,
                subscriptionValue: subscriptionValue, // Will be converted to number in API
                startDate: startDate
            };
            

            console.log("📤 Sending to modifyCartApi:", JSON.stringify(payload, null, 2));

            // Call modifyCartApi
           const result = await modifyCartApi(payload);
            if (result && (result.success == 1 || result.status === 'success')) {
                router.replace('/cart');
            } else {
                Alert.alert("Error", result.message || "Update failed");
            }
            
            console.log("📥 modifyCartApi Response:", result);

            // Check success
            if (result.success == 1 || result.status === 'success') {
                console.log("✅ Item updated successfully!");
                Alert.alert(
                    "Success",
                    "Your subscription has been updated",
                    [
                        {
                            text: "OK",
                            onPress: () => router.replace('/cart')
                        }
                    ]
                );
            } else {
                throw new Error(result.message || "Failed to update cart item");
            }

        } catch (error) {
            console.error("❌ Update Error:", error);
            Alert.alert(
                "Update Failed",
                error.message || "Please check your connection and try again"
            );
        } finally {
            setUpdating(false);
        }
    };

    // Date picker handler
    const onDateChange = (event, selectedDate) => {
        setShowPicker(Platform.OS === 'ios');
        if (selectedDate) {
            setStartDate(selectedDate);
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#08245c" />
                <Text style={styles.loadingText}>Loading product details...</Text>
            </View>
        );
    }

    return (
        <View style={styles.root}>
            <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 60 }}>
                <SootheHeader title="Modify Subscription" onMenuPress={() => setIsMenuOpen(true)} />
                
                <View style={[styles.card, isMobile && styles.cardMobile]}>
                    {/* Product Header */}
                    <View style={styles.headerRow}>
                        <View style={styles.imageCircle}>
                            <Image 
                                source={{ uri: params.image }} 
                                style={styles.image} 
                                resizeMode="contain" 
                            />
                        </View>
                        <View style={styles.headerText}>
                            <Text style={styles.title}>{params.name || "Product"}</Text>
                            <Text style={styles.priceText}>Price: ₹{unitPrice}</Text>
                            <Text style={styles.unitText}>{params.volume || "1 ltr"}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Subscribe / Trial Toggle */}
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity 
                            style={[styles.toggleBtn, mode === "subscribe" && styles.toggleBtnActive]} 
                            onPress={() => setMode("subscribe")}
                        >
                            <Text style={[styles.toggleText, mode === "subscribe" && styles.toggleTextActive]}>
                                SUBSCRIBE
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={[styles.toggleBtn, mode === "trial" && styles.toggleBtnActive]} 
                            onPress={() => setMode("trial")}
                        >
                            <Text style={[styles.toggleText, mode === "trial" && styles.toggleTextActive]}>
                                TRIAL FOR 7 DAYS
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Delivery Type Selection (Only for Subscribe mode) */}
                    {mode === "subscribe" && (
                        <View style={styles.radioRow}>
                            {["Daily", "Alternate", "Varying"].map((type) => (
                                <TouchableOpacity 
                                    key={type} 
                                    style={styles.radioItem} 
                                    onPress={() => setDeliveryType(type.toLowerCase())}
                                >
                                    <View style={[
                                        styles.radioOuter, 
                                        deliveryType === type.toLowerCase() && styles.radioOuterActive
                                    ]}>
                                        {deliveryType === type.toLowerCase() && (
                                            <View style={styles.radioInner} />
                                        )}
                                    </View>
                                    <Text style={styles.radioLabel}>{type}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Delivery Description */}
                    <Text style={styles.deliveryTitle}>
                        {deliveryType.charAt(0).toUpperCase() + deliveryType.slice(1)} Delivery
                    </Text>
                    <Text style={styles.deliveryDesc}>{getDeliveryDesc()}</Text>

                    {/* Quantity Controls */}
                    <View style={styles.qtyRow}>
                        <Text style={styles.sectionLabel}>
                            {deliveryType === "varying" ? "Day 1 Quantity" : "Quantity"}
                        </Text>
                        <View style={styles.qtyBox}>
                            <TouchableOpacity 
                                onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} 
                                style={styles.qtyControl}
                            >
                                <Text style={styles.qtySymbol}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.qtyNum}>{dailyQty}</Text>
                            <TouchableOpacity 
                                onPress={() => setDailyQty(dailyQty + 1)} 
                                style={styles.qtyControl}
                            >
                                <Text style={styles.qtySymbol}>+</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Day 2 Quantity (Only for Varying) */}
                    {deliveryType === "varying" && mode === "subscribe" && (
                        <View style={styles.qtyRow}>
                            <Text style={styles.sectionLabel}>Day 2 Quantity</Text>
                            <View style={styles.qtyBox}>
                                <TouchableOpacity 
                                    onPress={() => setDailyQtyDay2(Math.max(1, dailyQtyDay2 - 1))} 
                                    style={styles.qtyControl}
                                >
                                    <Text style={styles.qtySymbol}>−</Text>
                                </TouchableOpacity>
                                <Text style={styles.qtyNum}>{dailyQtyDay2}</Text>
                                <TouchableOpacity 
                                    onPress={() => setDailyQtyDay2(dailyQtyDay2 + 1)} 
                                    style={styles.qtyControl}
                                >
                                    <Text style={styles.qtySymbol}>+</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Start Date Picker */}
                    <View style={styles.dateRow}>
                        <Text style={styles.sectionLabel}>Select Start Date</Text>
                        <TouchableOpacity 
                            style={styles.datePickerInput} 
                            onPress={() => (Platform.OS === 'web' ? dateInputRef.current?.showPicker() : setShowPicker(true))}
                        >
                            <Text style={styles.dateText}>
                                {startDate.toLocaleDateString("en-GB")}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Duration Selection (Only for Subscribe mode) */}
                    {mode === "subscribe" && (
                        <View style={styles.durationSection}>
                            <Text style={styles.sectionLabel}>Select Duration</Text>
                            <View style={styles.durationGrid}>
                                {["1 Month", "3 Months", "6 Months", "12 Months"].map((item) => (
                                    <TouchableOpacity 
                                        key={item} 
                                        style={styles.durationItem} 
                                        onPress={() => setDuration(item)}
                                    >
                                        <View style={[
                                            styles.radioOuter, 
                                            duration === item && styles.radioOuterActive
                                        ]}>
                                            {duration === item && <View style={styles.radioInner} />}
                                        </View>
                                        <Text style={styles.durationLabel}>{item}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Quantity Breakdown (for Varying type) */}
                    {deliveryType === "varying" && mode === "subscribe" && (
                        <View style={styles.breakdownSection}>
                            <Text style={styles.breakdownTitle}>Quantity Breakdown:</Text>
                            <Text style={styles.breakdownText}>
                                Day 1 | ₹{unitPrice.toFixed(2)} x {dailyQty}
                            </Text>
                            <Text style={styles.breakdownText}>
                                Day 2 | ₹{unitPrice.toFixed(2)} x {dailyQtyDay2}
                            </Text>
                        </View>
                    )}

                    {/* Summary */}
                    <View style={styles.footerDivider} />
                    <View style={styles.summarySection}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Total Quantity:</Text>
                            <Text style={styles.summaryValue}>{calculation.totalQuantity}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.totalLabel}>Total Cost:</Text>
                            <Text style={styles.totalValue}>
                                ₹{mode === "trial" ? "0" : calculation.totalCost.toFixed(2)}
                            </Text>
                        </View>
                    </View>

                    {/* Update Button */}
                    <TouchableOpacity 
                        style={styles.addBtn} 
                        onPress={handleUpdate} 
                        disabled={updating}
                    >
                        {updating ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.addBtnText}>
                                {mode === "trial" ? "START TRIAL" : "UPDATE SUBSCRIPTION"}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Web Date Input (hidden) */}
            {Platform.OS === "web" && (
                <input 
                    type="date" 
                    ref={dateInputRef} 
                    onChange={(e) => setStartDate(new Date(e.target.value))} 
                    style={{ opacity: 0, position: 'absolute', zIndex: -1 }} 
                />
            )}

            {/* Native Date Picker */}
            {showPicker && Platform.OS !== "web" && (
                <DateTimePicker 
                    value={startDate} 
                    mode="date" 
                    display="calendar" 
                    onChange={onDateChange}
                    minimumDate={new Date()}
                />
            )}

            <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#fff" },
    center: { 
        flex: 1, 
        justifyContent: "center", 
        alignItems: "center" 
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: "#666"
    },
    card: { 
        width: 600, 
        borderRadius: 25, 
        borderWidth: 1, 
        borderColor: "#ddd", 
        padding: 30, 
        backgroundColor: '#fff', 
        marginTop: 20 
    },
    cardMobile: { width: "95%", padding: 20 },
    headerRow: { flexDirection: "row", alignItems: 'center' },
    imageCircle: { 
        width: 80, 
        height: 80, 
        borderRadius: 40, 
        borderWidth: 1, 
        borderColor: '#eee', 
        justifyContent: "center", 
        alignItems: "center", 
        marginRight: 20 
    },
    image: { width: 50, height: 60 },
    title: { fontSize: 24, fontWeight: "bold", color: '#000' },
    priceText: { fontSize: 18, fontWeight: "600", color: '#333', marginTop: 4 },
    unitText: { fontSize: 16, color: "#888", marginTop: 2 },
    divider: { height: 1, backgroundColor: "#eee", marginVertical: 20 },
    toggleContainer: { 
        flexDirection: 'row', 
        backgroundColor: '#f5f3e7', 
        borderRadius: 8, 
        padding: 4, 
        marginBottom: 25 
    },
    toggleBtn: { 
        flex: 1, 
        paddingVertical: 10, 
        alignItems: 'center', 
        borderRadius: 6 
    },
    toggleBtnActive: { backgroundColor: '#08245c' },
    toggleText: { fontWeight: '700', color: '#000', fontSize: 14 },
    toggleTextActive: { color: '#fff' },
    radioRow: { flexDirection: "row", gap: 15, marginBottom: 20 },
    radioItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    radioOuter: { 
        width: 20, 
        height: 20, 
        borderWidth: 2, 
        borderRadius: 10, 
        borderColor: '#ccc', 
        justifyContent: "center", 
        alignItems: "center" 
    },
    radioOuterActive: { borderColor: "#08245c" },
    radioInner: { 
        width: 10, 
        height: 10, 
        borderRadius: 5, 
        backgroundColor: "#08245c" 
    },
    radioLabel: { fontSize: 14, fontWeight: '500' },
    deliveryTitle: { 
        fontSize: 18, 
        fontWeight: '700', 
        color: '#000', 
        marginBottom: 5 
    },
    deliveryDesc: { 
        fontSize: 14, 
        color: '#444', 
        marginBottom: 20, 
        lineHeight: 20 
    },
    qtyRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 20 
    },
    sectionLabel: { fontSize: 16, fontWeight: '700', color: '#000' },
    qtyBox: { 
        flexDirection: 'row', 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 8, 
        width: 120, 
        height: 40, 
        alignItems: 'center' 
    },
    qtyControl: { flex: 1, alignItems: 'center' },
    qtySymbol: { fontSize: 20, fontWeight: 'bold' },
    qtyNum: { 
        fontSize: 16, 
        fontWeight: '700', 
        width: 30, 
        textAlign: 'center' 
    },
    dateRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: 25 
    },
    datePickerInput: { 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 8, 
        paddingHorizontal: 15, 
        paddingVertical: 10, 
        width: 150 
    },
    dateText: { fontSize: 14, color: '#333' },
    durationSection: { marginTop: 10, marginBottom: 20 },
    durationGrid: { 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        gap: 15, 
        marginTop: 15 
    },
    durationItem: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 8 
    },
    durationLabel: { fontSize: 14, fontWeight: '600' },
    breakdownSection: {
        backgroundColor: '#f9f9f9',
        padding: 15,
        borderRadius: 8,
        marginTop: 10,
        marginBottom: 15
    },
    breakdownTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#000',
        marginBottom: 8
    },
    breakdownText: {
        fontSize: 14,
        color: '#444',
        marginBottom: 4
    },
    footerDivider: { 
        height: 1, 
        backgroundColor: '#eee', 
        marginTop: 15, 
        marginBottom: 15 
    },
    summarySection: {
        marginBottom: 20
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8
    },
    summaryLabel: {
        fontSize: 16,
        color: '#666'
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333'
    },
    totalLabel: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: '#000'
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#08245c'
    },
    addBtn: { 
        backgroundColor: "#08245c", 
        paddingVertical: 15, 
        borderRadius: 8, 
        alignItems: 'center' 
    },
    addBtnText: { 
        color: "#fff", 
        fontWeight: "bold", 
        fontSize: 16 
    }
});