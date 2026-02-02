import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions
} from "react-native";
import { Calendar } from 'react-native-calendars';
import { useAuth } from '../../context/AuthContext';
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';
import { modifyCartApi } from "../services/api";

const NAVY = "#08245c";

// --- New Logo Loader Component ---
const LogoLoader = () => (
    <View style={styles.loaderContainer}>
        <Image 
            source={{ uri: 'https://admin.soothenatural.com/image/catalog/Soothe%20Logo-01.png' }} 
            style={styles.loaderLogo} 
            resizeMode="contain" 
        />
        <ActivityIndicator size="small" color={NAVY} style={{ marginTop: 10 }} />
    </View>
);

export default function ModifyItemPage() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { width } = useWindowDimensions();
    const isMobile = width < 768;
    const isSmallDevice = width <= 425; // Changed from 320 to 425 to match your requirement
    const isLarge = width >= 1024;
    const isVerySmallDevice = width <= 375; // Added for extra small screens
    const isLocked = useRef(false);

    const { user, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && !user) {
            router.replace('/signin');
        }
    }, [user, isLoading]);

    // --- Identification Logic ---
    const isMilk = params.name?.toLowerCase().includes("milk");

    // --- State Management ---
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [customerId, setCustomerId] = useState(null);
    const [showPicker, setShowPicker] = useState(false);

    // Product Info
    const [unitPrice, setUnitPrice] = useState(0);
    const [productOptionId, setProductOptionId] = useState(null);
    const [selectedOptionValueId, setSelectedOptionValueId] = useState(null);
    
    // Default to tomorrow logic
    const defaultDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d;
    }, []);

    const [startDate, setStartDate] = useState(defaultDate);
    
    // Subscription Configuration
    const [mode, setMode] = useState("subscribe");
    const [deliveryType, setDeliveryType] = useState("daily");
    const [duration, setDuration] = useState("");
    const [dailyQty, setDailyQty] = useState(1);
    const [dailyQtyDay2, setDailyQtyDay2] = useState(1);

    // Helpers for Toggle States
    const isTrialActive = mode === "trial";
    const isSubscribeActive = mode === "subscribe";

    // --- Calendar Logic ---
    const tomorrowString = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    }, []);

    const markedDates = useMemo(() => {
        if (!startDate) return {};
        const s = startDate.toISOString().split('T')[0];
        return { [s]: { selected: true, selectedColor: NAVY, selectedTextColor: '#ffffff' } };
    }, [startDate]);

    // Initialize Data
    useEffect(() => {
        if (isLocked.current) return;

        const initializeData = async () => {
            try {
                const storedCustomerId = await AsyncStorage.getItem("customer_id");
                setCustomerId(storedCustomerId || "216");

                if (params.price) {
                    const cleanPrice = String(params.price).replace(/[₹,\s]/g, '');
                    setUnitPrice(parseFloat(cleanPrice) || 0);
                }

                if (params.subscription_type) {
                    setDeliveryType(params.subscription_type.toLowerCase());
                }

                if (params.subscription_value) {
                    const values = String(params.subscription_value).split(',');
                    setDailyQty(Number(values[0]) || 1);
                    if (values.length > 1) setDailyQtyDay2(Number(values[1]) || 1);
                }

                if (params.start_date) {
                    const parts = params.start_date.split('-');
                    if (parts.length === 3) {
                        const [d, m, y] = parts.map(Number);
                        const parsedDate = new Date(y, m - 1, d);
                        setStartDate(parsedDate > new Date() ? parsedDate : defaultDate);
                    }
                }

                const optionSource = params.current_option || params.option_json;
                if (optionSource) {
                    try {
                        const optionData = JSON.parse(optionSource);
                        if (typeof optionData === 'object' && !Array.isArray(optionData) && optionData !== null) {
                            const keys = Object.keys(optionData);
                            if (keys.length > 0) {
                                setProductOptionId(keys[0]);
                                setSelectedOptionValueId(optionData[keys[0]]);
                            }
                        }
                    } catch (e) { console.error(e); }
                }
            } finally {
                setLoading(false);
                isLocked.current = true;
            }
        };

        initializeData();
    }, [params.cart_id]);

    // Calculation Logic
    const calculation = useMemo(() => {
        if (!isMilk) {
            return { totalQuantity: dailyQty, totalCost: dailyQty * unitPrice };
        }

        if (mode === "subscribe" && !duration) {
            return { totalQuantity: 0, totalCost: 0 };
        }

        const monthsNum = parseInt(duration.split(' ')[0]) || 1;
        const totalDays = mode === "trial" ? 7 : monthsNum * 30;
        let runningQty = 0;
        
        for (let i = 0; i < totalDays; i++) {
            if (deliveryType === "daily") runningQty += dailyQty;
            else if (deliveryType === "alternate") { if (i % 2 === 0) runningQty += dailyQty; }
            else if (deliveryType === "varying") runningQty += (i % 2 === 0 ? dailyQty : dailyQtyDay2);
        }
        
        return {
            totalQuantity: runningQty,
            totalCost: runningQty * unitPrice
        };
    }, [duration, deliveryType, dailyQty, dailyQtyDay2, unitPrice, mode, isMilk]);

    const getDeliveryDesc = () => {
        if (!isMilk) return ""; 
        if (deliveryType === "daily") return "Fixed quantity is delivered on everydays.";
        if (deliveryType === "alternate") return "Fixed quantity is delivered on alternate days.";
        if (deliveryType === "varying") return "Varying quantities are repeated every 2 days.\n\nE.g. 1 bottle today, 2 bottles tomorrow, 1 bottle days after tomorrow, followed by 2 bottles again and so on.";
        return "";
    };

    // --- Handle Update & Redirect ---
    const handleUpdate = async () => {
        setUpdating(true);
        try {
            const day = String(startDate.getDate()).padStart(2, '0');
            const month = String(startDate.getMonth() + 1).padStart(2, '0');
            const year = startDate.getFullYear();       
            const formattedDateString = `${day}-${month}-${year}`;

            let subscriptionPlanId = "1";
            if (!isMilk) subscriptionPlanId = "1"; 
            else if (mode === "trial") subscriptionPlanId = "4";
            else if (deliveryType === "varying") subscriptionPlanId = "2";
            else if (deliveryType === "alternate") subscriptionPlanId = "3";

            const subscriptionValue = deliveryType === "varying" 
                ? `${dailyQty},${dailyQtyDay2}` 
                : String(dailyQty);

            const payload = {
                cart_id: params.cart_id,
                customerId: customerId,
                productId: params.product_id,
                quantity: calculation.totalQuantity,
                option: { [String(productOptionId || "239")]: String(selectedOptionValueId || "64") },
                subscriptionPlanId: subscriptionPlanId,
                deliveryType: isMilk ? deliveryType : "daily",
                subscriptionValue: subscriptionValue,
                startDate: formattedDateString,
                subscription_interval: "1", 
                delivery_time: "12:30"      
            };

            const result = await modifyCartApi(payload);
            
            if (result && (String(result.success) === "1" || result.status === 'success')) {
                Alert.alert("Success", "Your items have been updated", [{ text: "OK", onPress: () => router.replace('/cart') }]);
                setTimeout(() => router.replace('/cart'), 2000);
            } else {
                Alert.alert("Error", result?.message || "Update failed");
            }
        } catch (error) {
            Alert.alert("Update Failed", "Please check your connection");
        } finally {
            setUpdating(false);
        }
    };

    if (isLoading || loading || !user) {
        return (
            <View style={styles.center}>
                <LogoLoader />
            </View>
        );
    }

    return (
        <View style={styles.root}>
            <ScrollView contentContainerStyle={{ alignItems: "center", paddingBottom: 60 }}>
                <SootheHeader title={isMilk ? "Modify Subscription" : "Modify Item"} onMenuPress={() => setIsMenuOpen(true)} />
                
                <View style={[styles.card, isMobile && styles.cardMobile, isSmallDevice && styles.cardSmall]}>
                    {/* Header Section */}
                    <View style={[styles.headerRow, isVerySmallDevice && styles.headerRowColumn]}>
                        <View style={[
                            styles.imageCircle, 
                            isSmallDevice && styles.imageCircleSmall,
                            isVerySmallDevice && styles.imageCircleVerySmall
                        ]}>
                            <Image source={{ uri: params.image }} style={[
                                styles.image,
                                isSmallDevice && styles.imageSmall
                            ]} resizeMode="contain" />
                        </View>
                        <View style={[
                            styles.headerText, 
                            isVerySmallDevice && styles.headerTextColumn
                        ]}>
                            <Text 
                                style={[
                                    styles.title, 
                                    isMobile && styles.titleMobile,
                                    isSmallDevice && styles.titleSmall,
                                    isVerySmallDevice && styles.titleVerySmall
                                ]} 
                                numberOfLines={2}
                                adjustsFontSizeToFit
                                minimumFontScale={0.8}
                            >
                                {params.name || "Product"}
                            </Text>
                            <View style={[styles.priceRow, isVerySmallDevice && styles.priceRowColumn]}>
                                <Text style={[
                                    styles.priceText, 
                                    isSmallDevice && styles.priceTextSmall
                                ]}>
                                    Price: ₹{unitPrice}
                                </Text>
                                <Text style={[
                                    styles.unitText, 
                                    isSmallDevice && styles.unitTextSmall
                                ]}>
                                    {params.volume || "1 ltr"}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Milk Toggle Container - Swapped order for small devices */}
                  {isMilk ? (
    <View style={[
        styles.milkBadgeContainer, 
        isSmallDevice && styles.milkBadgeContainerSmall
    ]}>
        <View style={[
            styles.toggleContainer,
            isSmallDevice && styles.toggleContainerColumn,
            isVerySmallDevice && styles.toggleContainerVerySmall
        ]}>
            {/* For ALL devices, render SUBSCRIBE first */}
            <TouchableOpacity 
                onPress={() => setMode("subscribe")}
                style={[
                    styles.subscribeBtn, 
                    isSubscribeActive && styles.subscribeBtnActive,
                    isSmallDevice && styles.toggleButtonSmall,
                    isVerySmallDevice && styles.toggleButtonVerySmall
                ]}
            >
                <Text style={[
                    styles.subscribeText, 
                    isSubscribeActive && styles.subscribeTextActive,
                    isSmallDevice && styles.toggleTextSmall
                ]}>
                    SUBSCRIBE
                </Text>
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={() => setMode("trial")}
                style={[
                    styles.trialBtn, 
                    isTrialActive && styles.trialBtnActive,
                    isSmallDevice && styles.toggleButtonSmall,
                    isVerySmallDevice && styles.toggleButtonVerySmall
                ]}
            >
                <Text style={[
                    styles.trialText, 
                    isTrialActive && styles.trialTextActive,
                    isSmallDevice && styles.toggleTextSmall
                ]}>
                    TRAIL FOR 7 DAYS
                </Text>
            </TouchableOpacity>
        </View>
    </View>
) : (
    <View style={[styles.buyOnceBadge, isSmallDevice && styles.buyOnceBadgeSmall]}>
        <TouchableOpacity style={[
            styles.buyOnceButton,
            isSmallDevice && styles.buyOnceButtonSmall
        ]}>
            <Text style={[
                styles.buyOnceText,
                isSmallDevice && styles.buyOnceTextSmall
            ]}>BUY ONCE</Text>
        </TouchableOpacity>
    </View>
)}
                    {/* Delivery Type Selector (Milk Only) */}
                    {isMilk && mode === "subscribe" && (
                        <>
                            <View style={[styles.radioRow, isSmallDevice && styles.radioRowColumn]}>
                                {["Daily", "Alternate", "Varying"].map((type) => (
                                    <TouchableOpacity key={type} style={styles.radioItem} onPress={() => setDeliveryType(type.toLowerCase())}>
                                        <View style={[styles.radioOuter, deliveryType === type.toLowerCase() && styles.radioOuterActive]}>
                                            {deliveryType === type.toLowerCase() && <View style={styles.radioInner} />}
                                        </View>
                                        <Text style={[
                                            styles.radioLabel,
                                            isSmallDevice && styles.radioLabelSmall
                                        ]}>{type}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <Text style={[
                                styles.deliveryTitle,
                                isSmallDevice && styles.deliveryTitleSmall
                            ]}>{deliveryType.charAt(0).toUpperCase() + deliveryType.slice(1)} Delivery</Text>
                            <Text style={[
                                styles.deliveryDesc,
                                isSmallDevice && styles.deliveryDescSmall
                            ]}>{getDeliveryDesc()}</Text>
                        </>
                    )}

                    {/* Quantity Selector */}
                    <View style={[styles.qtyRow, isSmallDevice && styles.flexColumn]}>
                        <Text style={[
                            styles.sectionLabel,
                            isSmallDevice && styles.sectionLabelSmall
                        ]}>{deliveryType === "varying" && isMilk ? "Day 1 Quantity" : "Quantity"}</Text>
                        <View style={[styles.qtyBox, isSmallDevice && styles.qtyBoxSmall]}>
                            <TouchableOpacity onPress={() => setDailyQty(Math.max(1, dailyQty - 1))} style={styles.qtyControl}><Text style={styles.qtySymbol}>−</Text></TouchableOpacity>
                            <Text style={styles.qtyNum}>{dailyQty}</Text>
                            <TouchableOpacity onPress={() => setDailyQty(dailyQty + 1)} style={styles.qtyControl}><Text style={styles.qtySymbol}>+</Text></TouchableOpacity>
                        </View>
                    </View>

                    {isMilk && deliveryType === "varying" && mode === "subscribe" && (
                        <View style={[styles.qtyRow, isSmallDevice && styles.flexColumn]}>
                            <Text style={[
                                styles.sectionLabel,
                                isSmallDevice && styles.sectionLabelSmall
                            ]}>Day 2 Quantity</Text>
                            <View style={[styles.qtyBox, isSmallDevice && styles.qtyBoxSmall]}>
                                <TouchableOpacity onPress={() => setDailyQtyDay2(Math.max(1, dailyQtyDay2 - 1))} style={styles.qtyControl}><Text style={styles.qtySymbol}>−</Text></TouchableOpacity>
                                <Text style={styles.qtyNum}>{dailyQtyDay2}</Text>
                                <TouchableOpacity onPress={() => setDailyQtyDay2(dailyQtyDay2 + 1)} style={styles.qtyControl}><Text style={styles.qtySymbol}>+</Text></TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Start Date & End Date (Milk Only) */}
                    {isMilk && (
                        <>
                            <View style={[styles.dateRow, isSmallDevice && styles.flexColumn]}>
                                <Text style={[
                                    styles.sectionLabel,
                                    isSmallDevice && styles.sectionLabelSmall
                                ]}>Select Start Date</Text>
                                <TouchableOpacity style={[styles.datePickerInput, isSmallDevice && styles.datePickerSmall]} onPress={() => setShowPicker(true)}>
                                    <Text style={styles.dateText}>{startDate.toLocaleDateString("en-GB")}</Text>
                                </TouchableOpacity>
                            </View>

                            {mode === "subscribe" && (
                                <View style={styles.durationSection}>
                                    <Text style={[
                                        styles.sectionLabel,
                                        isSmallDevice && styles.sectionLabelSmall
                                    ]}>Select End Date</Text>
                                    <View style={[styles.durationGrid, isLarge && styles.durationGridLarge]}>
                                        {["1 Month", "3 Month", "6 Month", "12 Month"].map((item) => (
                                            <TouchableOpacity key={item} style={styles.durationItem} onPress={() => setDuration(item)}>
                                                <View style={[styles.radioOuter, duration === item && styles.radioOuterActive]}>
                                                    {duration === item && <View style={styles.radioInner} />}
                                                </View>
                                                <Text style={[
                                                    styles.durationLabel,
                                                    isSmallDevice && styles.durationLabelSmall
                                                ]}>{item}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                    {/* Total Amount calculation UI */}
                                    <View style={styles.totalCalculationContainer}>
                                        <Text style={[
                                            styles.totalAmountLabel,
                                            isSmallDevice && styles.totalAmountLabelSmall
                                        ]}>Total: </Text>
                                        <Text style={[
                                            styles.totalAmountValue,
                                            isSmallDevice && styles.totalAmountValueSmall
                                        ]}>{calculation.totalCost}</Text>
                                    </View>
                                </View>
                            )}
                            
                            <View style={styles.totalRow}>
                               
                            </View>
                        </>
                    )}

                    <View style={styles.footerDivider} />

                    {/* Footer Add Button */}
                    <TouchableOpacity style={[
                        styles.addBtn,
                        isSmallDevice && styles.addBtnSmall
                    ]} onPress={handleUpdate} disabled={updating}>
                        {updating ? <ActivityIndicator color="#fff" /> : (
                            <View style={styles.btnContent}>
                                 <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#fff" />
                                <Text style={[
                                    styles.addBtnText,
                                    isSmallDevice && styles.addBtnTextSmall
                                ]}>ADD ITEM</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Calendar Modal */}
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

const styles = StyleSheet.create({
    // --- New Loader Styles ---
    loaderContainer: { justifyContent: 'center', alignItems: 'center' },
    loaderLogo: { width: 120, height: 60 },
    
    root: { flex: 1, backgroundColor: "#fff" },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },

    card: { 
        width: 634,
        maxWidth: '92%',
        borderRadius: 40, 
        borderWidth: 1, 
        borderColor: "#c8c1aa", 
        padding: 30, 
        paddingBottom: 60, 
        backgroundColor: '#fff', 
        marginTop: 80,
    },
    cardMobile: { 
        width: "95%", 
        padding: 20, 
        marginTop: 30, 
        borderRadius: 30 
    },
    cardSmall: {
        padding: 15,
        marginTop: 40,
        borderRadius: 20,
    },

    // Header Section with responsive fixes
    headerRow: { 
        flexDirection: "row", 
        alignItems: 'center' 
    },
    headerRowColumn: {
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 15,
    },
    imageCircle: { 
        width: 100, 
        height: 100, 
        borderRadius: 50, 
        borderWidth: 1, 
        borderColor: '#eee', 
        justifyContent: "center", 
        alignItems: "center", 
        marginRight: 20 
    },
    imageCircleSmall: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginRight: 15,
    },
    imageCircleVerySmall: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 0,
        alignSelf: 'center',
    },
    image: { 
        width: 60, 
        height: 80 
    },
    imageSmall: {
        width: 45,
        height: 60,
    },
    
    headerText: {
        flex: 1,
    },
    headerTextColumn: {
        width: '100%',
        alignItems: 'center',
        textAlign: 'center',
    },
    
    // Product Title fixes for small devices
    title: { 
        fontSize: 30, 
        fontWeight: "700", 
        color: "#000",
        lineHeight: 34,
    },
    titleMobile: {
        fontSize: 26,
        lineHeight: 30,
    },
    titleSmall: {
        fontSize: 22,
        lineHeight: 26,
        maxWidth: '100%',
        flexWrap: 'wrap',
    },
    titleVerySmall: {
        fontSize: 18,
        lineHeight: 22,
        textAlign: 'center',
        marginTop: 5,
    },
    
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        gap: 10,
    },
    priceRowColumn: {
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
    },
    priceText: { 
        fontSize: 20, 
        fontWeight: "bold" 
    },
    priceTextSmall: {
        fontSize: 16,
    },
    unitText: { 
        fontSize: 16, 
        color: "#888" 
    },
    unitTextSmall: {
        fontSize: 14,
    },
    
    divider: { 
        height: 1, 
        backgroundColor: "#ccc", 
        marginVertical: 30 
    },

    /* --- Toggle Container Fixes for Small Devices --- */
    milkBadgeContainer: {
        backgroundColor: '#f3f1e2',
        width: 572,
        maxWidth: '100%',
        height: 53,
        padding: 6,
        borderRadius: 15,
        marginBottom: 35,
        borderWidth: 1,
        borderColor: '#e8e5d5',
        flexDirection: 'row',
        alignItems: 'center',
    },
    milkBadgeContainerSmall: {
        height: 'auto',
        minHeight: 53,
        padding: 8,
        marginBottom: 25,
    },
    
    toggleContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center',
        flex: 1,
        gap: 5,
    },
    toggleContainerColumn: {
        flexDirection: 'column',
        gap: 8,
    },
    toggleContainerVerySmall: {
        gap: 5,
    },
    
    /* Toggle Buttons - Responsive */
    subscribeBtn: { 
        height: 41,
        width: 125.078,
        maxWidth: '45%',
        alignItems: 'center', 
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: 'transparent',
        paddingVertical: 10,
    },
    trialBtn: { 
        height: 41,
        width: 174.062,
        maxWidth: '50%',
        alignItems: 'center', 
        justifyContent: 'center',
        borderRadius: 10,
        backgroundColor: 'transparent',
        paddingVertical: 10,
    },
    toggleButtonSmall: {
        width: '100%',
        maxWidth: '100%',
        height: 38,
        paddingVertical: 8,
    },
    toggleButtonVerySmall: {
        height: 36,
        paddingVertical: 6,
    },
    
    subscribeBtnActive: { 
        backgroundColor: '#02225D', 
    },
    trialBtnActive: { 
        backgroundColor: '#02225D', 
    },
    
    subscribeText: { 
        fontWeight: '500', 
        fontSize: 16, 
        color: '#000' 
    },
    trialText: { 
        fontWeight: '500', 
        fontSize: 16, 
        color: '#000' 
    },
    toggleTextSmall: {
        fontSize: 14,
    },
    
    subscribeTextActive: { 
        color: '#fff' 
    },
    trialTextActive: { 
        color: '#fff' 
    },
    
    /* Buy Once Styling */
    buyOnceBadge: {
        backgroundColor: '#f3f1e2',
        width: 572,
        maxWidth: '100%',
        height: 53,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#BEBCAB'
    },
    buyOnceBadgeSmall: {
        height: 45,
        marginBottom: 15,
    },
    buyOnceButton: { 
        backgroundColor: NAVY, 
        paddingHorizontal: 35, 
        paddingVertical: 14, 
        borderRadius: 10 
    },
    buyOnceButtonSmall: {
        paddingHorizontal: 25,
        paddingVertical: 10,
    },
    buyOnceText: { 
        fontWeight: '700', 
        fontSize: 16, 
        color: '#fff' 
    },
    buyOnceTextSmall: {
        fontSize: 14,
    },

    /* Other responsive styles */
    radioRow: { 
        flexDirection: "row", 
        gap: 15, 
        marginBottom: 25, 
        flexWrap: 'wrap' 
    },
    radioRowColumn: { 
        flexDirection: 'column', 
        gap: 10 
    },
    radioItem: { 
        flexDirection: "row", 
        alignItems: "center", 
        gap: 8 
    },
    radioOuter: { 
        width: 22, 
        height: 22, 
        borderWidth: 2, 
        borderRadius: 11, 
        borderColor: '#ccc', 
        justifyContent: "center", 
        alignItems: "center" 
    },
    radioOuterActive: { 
        borderColor: NAVY 
    },
    radioInner: { 
        width: 10, 
        height: 10, 
        borderRadius: 5, 
        backgroundColor: NAVY 
    },
    radioLabel: { 
        fontSize: 14, 
        fontWeight: '500' 
    },
    radioLabelSmall: {
        fontSize: 12,
    },

    deliveryTitle: { 
        fontSize: 20, 
        fontWeight: '700', 
        marginBottom: 8 
    },
    deliveryTitleSmall: {
        fontSize: 16,
    },
    deliveryDesc: { 
        fontSize: 18, 
        color: '#444', 
        marginBottom: 30, 
        lineHeight: 22 
    },
    deliveryDescSmall: {
        fontSize: 14,
        lineHeight: 18,
        marginBottom: 20,
    },

    qtyRow: { 
        flexDirection: 'row',  
        alignItems: 'center', 
        marginBottom: 35 
    },
    flexColumn: { 
        flexDirection: 'column', 
        alignItems: 'flex-start', 
        gap: 10 
    },
    sectionLabel: { 
        fontSize: 20, 
        fontWeight: '500' 
    },
    sectionLabelSmall: {
        fontSize: 16,
    },
    qtyBox: { 
        flexDirection: 'row', 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 12, 
        width: 141, 
        height: 41, 
        alignItems: 'center', 
        marginLeft: 20, 
    },
    qtyBoxSmall: { 
        marginLeft: 0,
        width: 120,
        height: 38,
    },
    qtyControl: { 
        flex: 1, 
        alignItems: 'center' 
    },
    qtySymbol: { 
        fontSize: 26, 
        fontWeight: 'bold' 
    },
    qtyNum: { 
        fontSize: 18, 
        fontWeight: '700', 
        width: 40, 
        textAlign: 'center' 
    },

    dateRow: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        marginBottom: 30 
    },
    datePickerInput: { 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 12, 
        paddingHorizontal: 15, 
        paddingVertical: 12, 
        width: 180, 
        marginLeft: 20,
    },
    datePickerSmall: { 
        marginLeft: 0, 
        width: '100%' 
    },
    dateText: { 
        fontSize: 14, 
        color: '#333' 
    },

    durationSection: { 
        marginBottom: 35 
    },
    durationGrid: { 
        flexDirection: 'row', 
        flexWrap: 'wrap', 
        gap: 4, 
        marginTop: 4 
    },
    durationGridLarge: { 
        flexDirection: 'row',  
        marginTop: 18, 
        gap: 15  
    },
    durationItem: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        gap: 4,
        marginRight: 15,
        marginBottom: 8,
    },
    durationLabel: { 
        fontSize: 16, 
        fontWeight: '600' 
    },
    durationLabelSmall: {
        fontSize: 14,
    },

    totalCalculationContainer: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'baseline',
        flexWrap: 'wrap'
    },
    totalAmountLabel: {
        fontSize: 20,
        fontWeight: '500',
        color: '#000'
    },
    totalAmountLabelSmall: {
        fontSize: 16,
    },
    totalAmountValue: {
        fontSize: 20,
        fontWeight: '500',
        color: '#000'
    },
    totalAmountValueSmall: {
        fontSize: 16,
    },

    footerDivider: { 
        height: 1, 
        backgroundColor: '#ccc', 
        marginBottom: 30 
    },

    addBtn: { 
        backgroundColor: NAVY, 
        paddingVertical: 14, 
        borderRadius: 12, 
        alignItems: 'center', 
        width: 180, 
        maxWidth: '100%', 
        height: 50,
        justifyContent:'center' 
    },
    addBtnSmall: {
        width: 160,
        height: 45,
        paddingVertical: 12,
    },
    btnContent: { 
        flexDirection: 'row', 
        alignItems: 'center' 
    },
    plusIcon: { 
        color: '#fff', 
        fontSize: 20, 
        fontWeight: 'bold', 
        marginRight: 10 
    },
    addBtnText: { 
        color: "#fff", 
        fontWeight: "700", 
        fontSize: 16, 
        letterSpacing: 0.5 
    },
    addBtnTextSmall: {
        fontSize: 14,
    },

    modalOverlay: { 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        alignItems: 'center' 
    },
    calendarContainer: { 
        backgroundColor: '#fff', 
        borderRadius: 20, 
        padding: 25, 
        width: '90%', 
        maxWidth: 360 
    },
});