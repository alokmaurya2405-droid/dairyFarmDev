// import { Picker } from '@react-native-picker/picker';
// import { useRouter } from 'expo-router';
// import { useCallback, useEffect, useState } from 'react';
// import {
//   Image,
//   Modal,
//   SafeAreaView,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   useWindowDimensions,
//   View
// } from 'react-native';

// import { useAuth } from "../../context/AuthContext";
// import LogoLoader from "../components/LogoLoader";
// import ProtectedRoute from '../components/ProtectedRoute';
// import SootheHeader from '../components/SootheHeader';
// import {
//   fetchCancelledSubscriptions,
//   fetchSubscriptions,
// } from '../services/api';

// const getStatusDetails = (status) => {
//   const s = String(status || '').toLowerCase().trim();
//   switch (s) {
//     case 'pending':
//       return { label: 'Pending', color: '#edbe94', bg: '#ffefe0' };
//     case 'processing':
//       return { label: 'Processing', color: '#348300', bg: '#ccfeab' };
//     case 'complete':
//     case 'active':
//       return { label: 'Complete', color: '#348300', bg: '#ccfeab' };
//     case 'cancelled':
//     case 'denied':
//       return { label: 'Cancelled', color: '#d9534f', bg: '#f2dede' };
//     default:
//       return { label: status, color: '#348300', bg: '#ccfeab' };
//   }
// };

// const getProductName = (item) =>
//   item?.line_items?.[0]?.name ||
//   item?.line_items?.[0]?.model ||
//   item?.product_data?.name ||
//   'Product';

// function SubscriptionsContent() {
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const isMobile = width < 768;

//   const { user, isLoading: authLoading } = useAuth();
//   const [subscriptions, setSubscriptions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [viewType, setViewType] = useState('active'); 

//   const [historyVisible, setHistoryVisible] = useState(false);
//   const [selectedHistory, setSelectedHistory] = useState([]);
//   const [modifyModalVisible, setModifyModalVisible] = useState(false);
//   const [subModalVisible, setSubModalVisible] = useState(false);
//   const [selectedItem, setSelectedItem] = useState(null);
//   const [deliveryInstruction, setDeliveryInstruction] = useState('');

//   const [dailyMods, setDailyMods] = useState([
//     { id: 1, date: '2026-01-22', qty: 1, size: '500 ml' },
//     { id: 2, date: '2026-01-23', qty: 1, size: '500 ml' },
//     { id: 3, date: '2026-01-24', qty: 1, size: '500 ml' },
//   ]);

//   const formatDateString = (dateStr) => {
//     if (!dateStr) return "";
//     const options = { year: "numeric", month: "long", day: "numeric" };
//     return new Date(dateStr).toLocaleDateString("en-US", options);
//   };

//   useEffect(() => {
//     if (!authLoading && (!user || user.customer_id === "undefined")) {
//       router.replace('/signin');
//     }
//   }, [user, authLoading]);

//   const loadData = useCallback(async () => {
//     if (!user?.customer_id || user.customer_id === "undefined") return;
//     setLoading(true);
//     // Clearing subscriptions only if changing viewType to avoid flicker
//     setSubscriptions([]); 
//     try {
//       const data = viewType === 'active' 
//         ? await fetchSubscriptions(user.customer_id) 
//         : await fetchCancelledSubscriptions(user.customer_id);
//       setSubscriptions(Array.isArray(data) ? data : []);
//     } catch (e) {
//       console.error('Subscription fetch error:', e);
//       setSubscriptions([]);
//     } finally {
//       setLoading(false);
//     }
//   }, [viewType, user]);

//   useEffect(() => {
//     if (user) loadData();
//   }, [loadData, user]);

//   const updateDailyQty = (id, delta) => {
//     setDailyMods(prev => prev.map(m => m.id === id ? { ...m, qty: Math.max(0, m.qty + delta) } : m));
//   };

//   const calculateTotal = () => {
//     return subscriptions.reduce((sum, item) => sum + parseFloat(item.total || 0), 0).toFixed(2);
//   };

//   // --- RENDERING ONLY LOADER WHEN FETCHING ---
//   if (loading && subscriptions.length === 0) {
//     return (
//       <View style={{ flex: 1, backgroundColor: '#FFF' }}>
//         <SootheHeader />
//         <LogoLoader visible={true} />
//       </View>
//     );
//   }

//   const renderCard = (item) => {
//     const status = getStatusDetails(item.order_status);
//     const dateAdded = item.date_added?.split(' ')[0] || 'N/A';
//     const lineItem = item?.line_items?.[0] || {};
//     const qty = lineItem.quantity || item.quantity || '0';
//     const unitPrice = parseFloat(lineItem.price || item.price || 0).toFixed(2);
//     const totalAmount = parseFloat(item.total || 0).toFixed(2);
//     const canModify = viewType === 'active' && ['pending', 'processing'].includes(String(item.order_status).toLowerCase());

//     return (
//       <View key={item.subscription_id || item.order_id} style={styles.card}>
//         <View style={[styles.cardMain, isMobile && styles.column]}>
//           <View style={[styles.section, isMobile ? styles.fullWidth : { width: '25%' }]}>
//             <Text style={styles.dateHeader}>{dateAdded}</Text>
//             <View style={{ marginTop: 10 }}>
//               <Text style={styles.infoLabel}>Order No: <Text style={styles.bold}>{item.order_id}</Text></Text>
//               <Text style={styles.infoLabel}>Total: <Text style={styles.bold}>₹{totalAmount}</Text></Text>
//               <View style={styles.statusRow}>
//                 <Text style={styles.infoLabel}>Status:</Text>
//                 <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
//                   <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
//                 </View>
//               </View>
//             </View>
//           </View>
//           {!isMobile && <View style={styles.verticalDivider} />}
//           <View style={[styles.section, styles.flexRow, isMobile ? styles.fullWidth : { flex: 2 }]}>
//             <View style={styles.imageWrapper}>
//               <Image
//                 source={item.image ? { uri: item.image } : require('../../assets/images/milk.png')}
//                 style={styles.prodImg}
//                 resizeMode="contain"
//               />
//             </View>
//             <View style={styles.textDetails}>
//               <Text style={styles.prodName}>{getProductName(item)}</Text>
//               <Text style={styles.unitDetail}>₹{unitPrice} x {qty} | {item.frequency || 'Daily'}</Text>
//               <Text style={styles.unitDetail}>Start Date: {item.start_date || dateAdded}</Text>
//               <Text style={styles.qtyText}>Total Qty: <Text style={styles.bold}>{qty}</Text></Text>
//             </View>
//           </View>
//           {canModify && (
//             <>
//               {!isMobile && <View style={styles.verticalDivider} />}
//               <View style={[styles.section, isMobile ? styles.rowBetween : styles.actionCol]}>
//                 <TouchableOpacity style={styles.btnModify} onPress={() => { setSelectedItem(item); setModifyModalVisible(true); }}>
//                     <Text style={styles.modifyText}>MODIFY</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.btnVacation}><Text style={styles.vacationText}>VACATION</Text></TouchableOpacity>
//               </View>
//             </>
//           )}
//         </View>
//         {viewType === 'active' && (
//           <View style={[styles.cardFooter, isMobile && styles.column]}>
//             <TouchableOpacity onPress={() => { setSelectedItem(item); setSubModalVisible(true); }}>
//               <Text style={styles.footerLink}>MODIFY SUBSCRIPTION ORDER</Text>
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => { setSelectedHistory(item.pause_dates || []); setHistoryVisible(true); }}>
//               <Text style={styles.footerLink}>VACATION HISTORY</Text>
//             </TouchableOpacity>
//           </View>
//         )}
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
//       <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
//         {/* Header is now inside ScrollView so it scrolls, but outside the 1200px container for full width */}
//         <SootheHeader />

//         <View style={styles.scrollContainer}>
//           <View style={[styles.headerRow, isMobile && styles.column]}>
//             <Text style={[styles.title, isMobile && { fontSize: 22, marginBottom: 15 }]}>
//               {viewType === 'active' ? 'Active Subscriptions' : 'Inactive Subscriptions'}
//             </Text>
//             <View style={[styles.topButtons, isMobile && styles.fullWidth]}>
//               <TouchableOpacity style={[styles.toggleBtn, isMobile && { flex: 1 }]} onPress={() => setViewType(viewType === 'active' ? 'inactive' : 'active')}>
//                 <Text style={styles.toggleBtnText}>{viewType === 'active' ? 'INACTIVE LIST' : 'ACTIVE LIST'}</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.toggleBtn, isMobile && { flex: 1 }]} onPress={() => router.push('/screens/ModifyLogPage')}>
//                   <Text style={styles.toggleBtnText}>MODIFY LOG</Text>
//               </TouchableOpacity>  
//             </View>
//           </View>

//           {subscriptions.length === 0 ? (
//             <View style={styles.emptyContainer}><Text style={styles.emptyText}>No subscriptions found.</Text></View>
//           ) : (
//             <>
//               {subscriptions.map(renderCard)}
              
//               <View style={styles.summaryContainer}>
//                 <Text style={styles.sectionHeading}>Delivery Instruction</Text>
//                 <TextInput
//                   style={styles.instructionInput}
//                   placeholder="Delivery Instruction"
//                   value={deliveryInstruction}
//                   onChangeText={setDeliveryInstruction}
//                   multiline={true}
//                 />

//                 <Text style={[styles.sectionHeading, { marginTop: 30 }]}>Order Summary</Text>
//                 <View style={styles.summaryRow}>
//                   <Text style={styles.summaryLabel}>Subtotal</Text>
//                   <Text style={styles.summaryValue}>₹{calculateTotal()}</Text>
//                 </View>
//                 <View style={styles.summaryRow}>
//                   <Text style={[styles.summaryLabel, styles.boldText]}>Total</Text>
//                   <Text style={[styles.summaryValue, styles.boldText]}>₹{calculateTotal()}</Text>
//                 </View>

//                 <Text style={[styles.sectionHeading, { marginTop: 30 }]}>Payments</Text>
//                 <View style={styles.paymentBox}>
//                   <View style={styles.radioCircle}>
//                     <View style={styles.radioInner} />
//                   </View>
//                   <Text style={styles.paymentText}>Credit card/Debit card/Net banking</Text>
//                 </View>

//                 <TouchableOpacity style={styles.placeOrderBtn}>
//                   <Text style={styles.placeOrderText}>PLACE YOUR ORDER</Text>
//                 </TouchableOpacity>
//               </View>
//             </>
//           )}
//         </View>
//       </ScrollView>

//       {/* --- MODALS --- */}
//       <Modal visible={modifyModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxWidth: 800 }]}>
//             <View style={styles.modalHeader}>
//               <View><Text style={styles.modalTitle}>Modify</Text><Text style={styles.modalSubTitle}>{getProductName(selectedItem)}</Text></View>
//               <TouchableOpacity onPress={() => setModifyModalVisible(false)}><View style={styles.closeCircle}><Text>✕</Text></View></TouchableOpacity>
//             </View>
//             <ScrollView style={{ maxHeight: 400 }}>
//               {dailyMods.map((mod) => (
//                 <View key={mod.id} style={styles.modifyRow}>
//                   <Text style={styles.rowDate}>{mod.date}</Text>
//                   <Text style={styles.rowQtyLabel}>Quantity : {mod.qty}</Text>
//                   <View style={styles.pickerContainer}>
//                       <Picker selectedValue={mod.size} style={styles.pickerStyle}>
//                          <Picker.Item label="500 ml" value="500 ml" /><Picker.Item label="1 Ltr" value="1 Ltr" />
//                       </Picker>
//                   </View>
//                   <View style={styles.counterGroup}>
//                     <TouchableOpacity onPress={() => updateDailyQty(mod.id, -1)} style={styles.counterBtn}><Text style={styles.counterText}>−</Text></TouchableOpacity>
//                     <Text style={styles.counterVal}>{mod.qty}</Text>
//                     <TouchableOpacity onPress={() => updateDailyQty(mod.id, 1)} style={styles.counterBtn}><Text style={styles.counterText}>+</Text></TouchableOpacity>
//                   </View>
//                   <View style={styles.rowActions}>
//                     <TouchableOpacity style={styles.btnUpdateSmall}><Text style={styles.btnUpdateText}>UPDATE</Text></TouchableOpacity>
//                     <TouchableOpacity style={styles.btnPauseSmall}><Text style={styles.btnUpdateText}>PAUSE</Text></TouchableOpacity>
//                   </View>
//                 </View>
//               ))}
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>

//       <Modal visible={subModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxWidth: 700 }]}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Modify Subscription Order</Text>
//               <TouchableOpacity onPress={() => setSubModalVisible(false)}><View style={styles.closeCircle}><Text>✕</Text></View></TouchableOpacity>
//             </View>
//             <View style={styles.subModifyBody}>
//                <Image source={selectedItem?.image ? { uri: selectedItem.image } : require('../../assets/images/milk.png')} style={{ width: 60, height: 80 }} resizeMode="contain" />
//                <View style={{ flex: 1, marginLeft: 15 }}>
//                   <Text style={styles.prodName}>{getProductName(selectedItem)}</Text>
//                   <Text style={styles.unitDetail}>₹45.00 x 30</Text>
//                   <Text style={[styles.bold, { marginTop: 10 }]}>Total: ₹1350.00</Text>
//                </View>
//                <View style={styles.counterGroup}>
//                   <TouchableOpacity style={styles.counterBtn}><Text style={styles.counterText}>−</Text></TouchableOpacity>
//                   <Text style={styles.counterVal}>1</Text>
//                   <TouchableOpacity style={styles.counterBtn}><Text style={styles.counterText}>+</Text></TouchableOpacity>
//                </View>
//             </View>
//             <View style={styles.subModalFooter}>
//                 <TouchableOpacity style={styles.btnCancelSub}><Text style={styles.cancelSubText}>CANCEL SUBSCRIPTION</Text></TouchableOpacity>
//                 <TouchableOpacity style={styles.btnSaveSub}><Text style={styles.btnUpdateText}>SAVE</Text></TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       <Modal animationType="fade" transparent={true} visible={historyVisible} onRequestClose={() => setHistoryVisible(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Vacation History</Text>
//               <TouchableOpacity onPress={() => setHistoryVisible(false)}><View style={styles.closeCircle}><Text style={styles.closeIcon}>✕</Text></View></TouchableOpacity>
//             </View>
//             <View style={styles.modalBody}>
//               {selectedHistory?.length > 0 ? selectedHistory.map((pause, idx) => (
//                 <View key={idx} style={styles.historyRow}>
//                   <Text style={styles.historyText}>Vacation from {formatDateString(pause.pause_start_date)} to {formatDateString(pause.pause_end_date)}</Text>
//                 </View>
//               )) : <Text style={styles.noHistoryText}>No history found.</Text>}
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Loader for background re-fetches */}
//       <LogoLoader visible={loading && subscriptions.length > 0} />
//     </SafeAreaView>
//   );
// }

// export default function SubscriptionsPage() {
//   return <ProtectedRoute><SubscriptionsContent /></ProtectedRoute>;
// }

// const styles = StyleSheet.create({
//   scrollContainer: { 
//     padding: '4%', 
//     width: '100%', 
//     maxWidth: 1200, 
//     alignSelf: 'center',
//     paddingBottom: 50
//   },
//   headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
//   topButtons: { flexDirection: 'row', gap: 10 },
//   toggleBtn: { backgroundColor: '#002366', paddingVertical: 12, paddingHorizontal: 15, borderRadius: 8, alignItems: 'center' },
//   toggleBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
//   title: { fontSize: 28, fontWeight: '700', color: '#333' },
//   card: { backgroundColor: '#FFF', borderRadius: 20, borderWidth: 1, borderColor: '#EEE', marginBottom: 25, overflow: 'hidden', elevation: 3 },
//   cardMain: { flexDirection: 'row', padding: 20, alignItems: 'center' },
//   section: { paddingVertical: 10 },
//   fullWidth: { width: '100%' },
//   flexRow: { flexDirection: 'row', alignItems: 'center', gap: 15 },
//   column: { flexDirection: 'column', alignItems: 'flex-start' },
//   rowBetween: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 10 },
//   verticalDivider: { width: 1, height: '80%', backgroundColor: '#EEE', marginHorizontal: 20 },
//   dateHeader: { fontSize: 14, color: '#999', fontWeight: '600' },
//   infoLabel: { fontSize: 14, color: '#555', marginVertical: 2 },
//   bold: { fontWeight: '700', color: '#000' },
//   statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
//   statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
//   statusLabel: { fontSize: 12, fontWeight: '700' },
//   imageWrapper: { width: 80, height: 100, borderRadius: 10, borderWidth: 1, borderColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
//   prodImg: { width: '80%', height: '80%' },
//   textDetails: { flex: 1 },
//   prodName: { fontSize: 16, fontWeight: '700' },
//   unitDetail: { fontSize: 13, color: '#777' },
//   qtyText: { fontSize: 14, marginTop: 4 },
//   actionCol: { width: 130, gap: 10 },
//   btnModify: { backgroundColor: '#EBF5FF', paddingVertical: 8, borderRadius: 8, alignItems: 'center', flex: 1, marginHorizontal: 2 },
//   modifyText: { color: '#007AFF', fontWeight: '700', fontSize: 12 },
//   btnVacation: { backgroundColor: '#FFF4E5', paddingVertical: 8, borderRadius: 8, alignItems: 'center', flex: 1, marginHorizontal: 2 },
//   vacationText: { color: '#FF9500', fontWeight: '700', fontSize: 12 },
//   cardFooter: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#FAFAFA', borderTopWidth: 1, borderTopColor: '#EEE', gap: 10 },
//   footerLink: { color: '#002366', fontWeight: '700', fontSize: 13, textDecorationLine: 'underline' },
//   emptyContainer: { padding: 50, alignItems: 'center' },
//   emptyText: { color: '#999' },
  
//   summaryContainer: { marginTop: 20, padding: 10 },
//   sectionHeading: { fontSize: 22, fontWeight: 'bold', color: '#000', marginBottom: 15 },
//   instructionInput: { borderWidth: 1, borderColor: '#CCC', borderRadius: 8, padding: 15, height: 80, textAlignVertical: 'top' },
//   summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
//   summaryLabel: { fontSize: 18, color: '#333' },
//   summaryValue: { fontSize: 18, color: '#000' },
//   boldText: { fontWeight: 'bold' },
//   paymentBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#CCC', borderRadius: 10, padding: 20, marginTop: 15 },
//   radioCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#002366', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
//   radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#002366' },
//   paymentText: { fontSize: 16, color: '#000', fontWeight: '500' },
//   placeOrderBtn: { backgroundColor: '#002366', borderRadius: 10, paddingVertical: 18, alignItems: 'center', marginTop: 40 },
//   placeOrderText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },

//   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
//   modalContent: { backgroundColor: '#FFF', width: '95%', borderRadius: 10, padding: 25 },
//   modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
//   modalTitle: { fontSize: 20, fontWeight: '700', color: '#333' },
//   modalSubTitle: { fontSize: 16, color: '#666', marginTop: 4 },
//   closeCircle: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: '#333', justifyContent: 'center', alignItems: 'center' },
//   modifyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#EEE', flexWrap: 'wrap', gap: 10 },
//   rowDate: { width: 100, fontSize: 15, color: '#555' },
//   rowQtyLabel: { width: 120, fontSize: 15, color: '#555' },
//   pickerContainer: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, width: 120, height: 40, justifyContent: 'center' },
//   pickerStyle: { height: 40, width: '100%' },
//   counterGroup: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DDD', borderRadius: 8, overflow: 'hidden' },
//   counterBtn: { paddingHorizontal: 15, paddingVertical: 8, backgroundColor: '#FFF' },
//   counterText: { fontSize: 20, fontWeight: 'bold' },
//   counterVal: { paddingHorizontal: 15, fontSize: 16, fontWeight: '600' },
//   rowActions: { flexDirection: 'row', gap: 8 },
//   btnUpdateSmall: { backgroundColor: '#002366', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 5 },
//   btnPauseSmall: { backgroundColor: '#002366', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 5 },
//   btnUpdateText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
//   subModifyBody: { flexDirection: 'row', alignItems: 'center', paddingVertical: 30, borderBottomWidth: 1, borderBottomColor: '#EEE' },
//   subModalFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20, gap: 15 },
//   btnCancelSub: { borderWidth: 1, borderColor: '#FF4D4D', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 5 },
//   cancelSubText: { color: '#FF4D4D', fontWeight: '700', fontSize: 12 },
//   btnSaveSub: { backgroundColor: '#002366', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 5 },
//   modalBody: { paddingVertical: 10 },
//   historyRow: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
//   historyText: { fontSize: 14, color: '#444' },
//   noHistoryText: { textAlign: 'center', color: '#999', marginTop: 20 }
// });



import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import { useAuth } from "../../context/AuthContext";  
import LogoLoader from "../components/LogoLoader";
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';
import { fetchSubscriptions } from '../services/api';

const getStatusDetails = (status) => {
  const s = String(status || '').toLowerCase().trim();
  switch (s) {
    case 'pending': return { label: 'Pending', color: '#edbe94', bg: '#ffefe0' };
    case 'processing': return { label: 'Processing', color: '#348300', bg: '#ccfeab' };
    case 'complete':
    case 'active': return { label: 'Complete', color: '#348300', bg: '#ccfeab' };
    case 'cancelled':
    case 'denied': return { label: 'Cancelled', color: '#d9534f', bg: '#f2dede' };
    default: return { label: status, color: '#348300', bg: '#ccfeab' };
  }
};

const getProductName = (item) =>
  item?.line_items?.[0]?.name ||
  item?.line_items?.[0]?.model ||
  item?.product_data?.name ||
  'Product';

// Helper for DD-MM-YYYY (Handles both Date objects and YYYY-MM-DD strings)
const formatToDDMMYYYY = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parts = dateStr.split(' ')[0].split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    // If format is YYYY-MM-DD
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
};

function ActiveSubscriptionsContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { user, isLoading: authLoading } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState([]);
  const [modifyModalVisible, setModifyModalVisible] = useState(false);
  const [subModalVisible, setSubModalVisible] = useState(false);
  const [vacationModalVisible, setVacationModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [tempQty, setTempQty] = useState(1);

  const [dailyMods, setDailyMods] = useState([
    { id: 1, date: '11-02-2026', qty: 1, size: '500 ml' },
    { id: 2, date: '12-02-2026', qty: 1, size: '500 ml' },
    { id: 3, date: '13-02-2026', qty: 1, size: '500 ml' },
  ]);

  useEffect(() => {
    if (!authLoading && (!user || user.customer_id === "undefined")) {
      router.replace('/signin');
    }
  }, [user, authLoading]);

  const loadData = useCallback(async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;
    setLoading(true);
    try {
      const data = await fetchSubscriptions(user.customer_id);
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (e) {
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [loadData, user]);

  const updateDailyQty = (id, delta) => {
    setDailyMods(prev => prev.map(m => m.id === id ? { ...m, qty: Math.max(0, m.qty + delta) } : m));
  };

  const openSubModify = (item) => {
    setSelectedItem(item);
    setTempQty(parseInt(item?.line_items?.[0]?.quantity || 1));
    setSubModalVisible(true);
  };

  const openHistory = (item) => {
    // Updated to match your JSON: item.pause_dates
    setSelectedHistory(item.pause_dates || []); 
    setHistoryVisible(true);
  };

  const renderCard = (item) => {
    const status = getStatusDetails(item.order_status);
    const dateAdded = formatToDDMMYYYY(item.date_added);
    const totalAmount = parseFloat(item.total || 0).toFixed(2);
    const qty = item?.line_items?.[0]?.quantity || '0';
    const unitPrice = parseFloat(item?.line_items?.[0]?.price || 0).toFixed(2);

    return (
      <View key={item.subscription_id || item.order_id} style={[styles.card, isMobile && styles.cardMobile]}>
        <View style={[styles.dateBox, isMobile && styles.dateBoxMobile]}>
          <Text style={styles.dateText}>{dateAdded}</Text>
        </View>

        <View style={[styles.orderStatusBox, isMobile && styles.orderStatusBoxMobile]}>
          <Text style={styles.infoLabel}>Order No. : <Text style={styles.bold}>{item.order_id}</Text></Text>
          <Text style={styles.infoLabel}>Total: <Text style={styles.bold}>{totalAmount}</Text></Text>
          <View style={styles.statusRow}>
            <Text style={styles.infoLabel}>Status: </Text>
            <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
              <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.productSection, isMobile && styles.productSectionMobile]}>
          <View style={[styles.imageBox, isMobile && styles.imageBoxMobile]}>
            <Image source={item.image ? { uri: item.image } : require('../../assets/images/milk.png')} style={styles.prodImg} resizeMode="contain" />
          </View>
          <View style={[styles.productDetailBox, isMobile && styles.productDetailBoxMobile]}>
            <Text style={styles.prodName}>{getProductName(item)}</Text>
            <Text style={styles.unitDetail}>{unitPrice} x 1 | Daily</Text>
            <Text style={styles.unitDetail}>Start Date: {formatToDDMMYYYY(item.start_date)}</Text>
            <View style={{ marginTop: 10 }}>
              <Text style={styles.qtyLabel}>Total Qty: <Text style={styles.bold}>{qty}</Text></Text>
              <Text style={styles.qtyLabel}>Total: <Text style={styles.bold}>{totalAmount}</Text></Text>
            </View>
          </View>
        </View>

        <View style={[styles.actionBox, isMobile && styles.actionBoxMobile]}>
          <TouchableOpacity style={styles.btnModify} onPress={() => { setSelectedItem(item); setModifyModalVisible(true); }}>
              <Text style={styles.modifyText}>MODIFY</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnVacation} onPress={() => { setSelectedItem(item); setVacationModalVisible(true); }}>
              <Text style={styles.vacationText}>VACATION</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.cardFooter, isMobile && styles.cardFooterMobile]}>
          <TouchableOpacity onPress={() => openSubModify(item)}><Text style={styles.footerLink}>MODIFY SUBSCRIPTION ORDER</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => openHistory(item)}><Text style={styles.footerLink}>VACATION HISTORY</Text></TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <SootheHeader />
        <View style={styles.scrollContainer}>
          <View style={[styles.headerRow, isMobile && { flexDirection: 'column' }]}>
            <Text style={[styles.title, isMobile && { marginBottom: 15 }]}>Subscriptions</Text>
            <View style={styles.topButtons}>
              <TouchableOpacity style={styles.btnInactive} onPress={() => router.push('/screens/InactiveSubscriptionsContent')}><Text style={styles.topBtnText}>INACTIVE SUBSCRIPTIONS LIST</Text></TouchableOpacity>
              <TouchableOpacity style={styles.btnModifyLog} onPress={() => router.push('/screens/ModifyLogPage')}><Text style={styles.topBtnText}>MODIFY LOG</Text></TouchableOpacity>  
            </View>
          </View>
          {subscriptions.length === 0 ? <View style={styles.emptyContainer}><Text style={styles.emptyText}>No active subscriptions found.</Text></View> : subscriptions.map(renderCard)}
        </View>
      </ScrollView>

      {/* MODAL 1: MODIFY */}
      <Modal visible={modifyModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: isMobile ? '95%' : '85%', maxWidth: 900 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleText}>Modify</Text>
              <TouchableOpacity onPress={() => setModifyModalVisible(false)}><Text style={styles.closeX}>ⓧ</Text></TouchableOpacity>
            </View>
            <Text style={styles.modalProductName}>{getProductName(selectedItem)}</Text>
            {dailyMods.map((mod) => (
              <View key={mod.id} style={[styles.modifyRow, isMobile && {flexDirection: 'column', alignItems: 'flex-start', gap: 10}]}>
                <Text style={styles.modDate}>{mod.date}</Text>
                <Text style={styles.modQtyLabel}>Quantity : {mod.qty}</Text>
                <View style={[styles.pickerContainer, {width: isMobile ? '100%' : 120}]}><Picker style={styles.picker} selectedValue={mod.size}><Picker.Item label="500 ml" value="500 ml" /></Picker></View>
                <View style={styles.qtyActions}>
                  <TouchableOpacity onPress={() => updateDailyQty(mod.id, -1)} style={styles.qtyBtn}><Text style={styles.qtyBtnText}>−</Text></TouchableOpacity>
                  <Text style={styles.qtyVal}>{mod.qty}</Text>
                  <TouchableOpacity onPress={() => updateDailyQty(mod.id, 1)} style={styles.qtyBtn}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
                </View>
                <View style={{flexDirection: 'row', gap: 5, width: isMobile ? '100%' : 'auto'}}>
                    <TouchableOpacity style={[styles.btnUpdate, {flex: 1}]}><Text style={styles.btnTextWhite}>UPDATE</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.btnPause, {flex: 1}]}><Text style={styles.btnTextWhite}>PAUSE</Text></TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      </Modal>

      {/* MODAL 2: VACATION (WIDER & BIGGER) */}
      <Modal visible={vacationModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.vacationModalContent, { width: isMobile ? '90%' : 550, padding: 30 }]}>
            <Text style={styles.modalTitleText}>Pause Subscription</Text>
            <View style={styles.calendarHeaderWide}>
              <Text style={styles.calNav}>{'< 2025'}</Text>
              <Text style={styles.calYearLarge}>2026</Text>
              <Text style={styles.calNav}>{'2027 >'}</Text>
            </View>
            <View style={styles.calendarHeaderWide}>
              <Text style={styles.calNav}>{'< Jan'}</Text>
              <Text style={styles.calMonthLarge}>February</Text>
              <Text style={styles.calNav}>{'Mar >'}</Text>
            </View>
            <View style={styles.calGrid}>
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><Text key={d} style={styles.calDayHead}>{d}</Text>)}
              {Array.from({length:28}).map((_,i)=>(
                <TouchableOpacity key={i} style={[styles.calDate, i+1 === 10 && styles.calToday]}>
                  <Text style={[styles.calDateText, i+1 === 10 && {color:'#007AFF'}]}>{i+1}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalFooterBtns}>
              <TouchableOpacity style={[styles.btnUpdate, {flex: 1}]}><Text style={styles.btnTextWhite}>PAUSE</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.btnPause, {flex: 1}]} onPress={()=>setVacationModalVisible(false)}><Text style={styles.btnTextWhite}>CLOSE</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 3: MODIFY SUBSCRIPTION ORDER (DYNAMIC) */}
      <Modal visible={subModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: isMobile ? '95%' : '75%', maxWidth: 800 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitleText}>Modify Subscription Order</Text>
              <TouchableOpacity onPress={() => setSubModalVisible(false)}><Text style={styles.closeX}>ⓧ</Text></TouchableOpacity>
            </View>
            <View style={[styles.subModalBody, isMobile && {flexDirection: 'column'}]}>
              <Image source={selectedItem?.image ? {uri: selectedItem.image} : require('../../assets/images/milk.png')} style={styles.subModalImg} />
              <View style={{flex:1, marginLeft: isMobile ? 0 : 20, alignItems: isMobile ? 'center' : 'flex-start', marginVertical: 10}}>
                <Text style={[styles.bold, {fontSize: 18}]}>{getProductName(selectedItem)}</Text>
                <Text style={styles.unitDetail}>{selectedItem?.line_items?.[0]?.price} x {selectedItem?.line_items?.[0]?.quantity}</Text>
                <Text style={[styles.bold, {marginTop: 5}]}>Total: {selectedItem?.total}</Text>
              </View>
              <View style={styles.qtyActions}>
                  <TouchableOpacity style={styles.qtyBtn} onPress={()=>setTempQty(Math.max(1, tempQty-1))}><Text style={styles.qtyBtnText}>−</Text></TouchableOpacity>
                  <Text style={styles.qtyVal}>{tempQty}</Text>
                  <TouchableOpacity style={styles.qtyBtn} onPress={()=>setTempQty(tempQty+1)}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
              </View>
            </View>
            <View style={[styles.modalFooterBtns, {justifyContent: isMobile ? 'center' : 'flex-end', flexDirection: isMobile ? 'column' : 'row'}]}>
               <TouchableOpacity><Text style={[styles.cancelLink, {textAlign: isMobile ? 'center' : 'left'}]}>CANCEL SUBSCRIPTION</Text></TouchableOpacity>
               <TouchableOpacity style={styles.btnUpdate}><Text style={styles.btnTextWhite}>SAVE</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 4: VACATION HISTORY (FIXED FOR JSON STRUCTURE) */}
      <Modal visible={historyVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: isMobile ? '90%' : 550 }]}>
             <View style={styles.modalHeader}>
               <Text style={styles.modalTitleText}>Vacation History</Text>
               <TouchableOpacity onPress={() => setHistoryVisible(false)}><Text style={styles.closeX}>ⓧ</Text></TouchableOpacity>
             </View>
             <ScrollView style={{maxHeight: 450}}>
                {selectedHistory && selectedHistory.length > 0 ? (
                  selectedHistory.map((pause, idx) => (
                    <View key={idx} style={styles.historyRow}>
                       <Text style={styles.historyText}>
                         Vacation from <Text style={styles.bold}>{formatToDDMMYYYY(pause.pause_start_date)}</Text> to <Text style={styles.bold}>{formatToDDMMYYYY(pause.pause_end_date)}</Text>
                       </Text>
                    </View>
                  ))
                ) : (
                  <Text style={{textAlign: 'center', padding: 30, color: '#999', fontSize: 16}}>No vacation history available.</Text>
                )}
             </ScrollView>
          </View>
        </View>
      </Modal>

      <LogoLoader visible={loading && subscriptions.length > 0} />
    </SafeAreaView>
  );
}

export default function ActiveSubscriptionsPage() {
  return <ProtectedRoute><ActiveSubscriptionsContent /></ProtectedRoute>;
}

const styles = StyleSheet.create({
  scrollContainer: { width: '100%', maxWidth: 1285, alignSelf: 'center', marginTop: 100, paddingBottom: 50, paddingHorizontal: 15 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '700', color: '#000' },
  topButtons: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  btnInactive: { backgroundColor: '#02225D', height: 36, paddingHorizontal: 15, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  btnModifyLog: { backgroundColor: '#02225D', height: 36, paddingHorizontal: 15, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  topBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: '#FFFFFF', width: 1285, borderWidth: 1, borderColor: '#D1D1D1', borderRadius: 30, marginBottom: 30, flexDirection: 'row', flexWrap: 'wrap' },
  cardMobile: { width: '100%', flexDirection: 'column' },
  dateBox: { width: 201, padding: 20, borderRightWidth: 1, borderRightColor: '#D1D1D1', justifyContent: 'center', alignItems: 'center' },
  dateBoxMobile: { width: '100%', borderRightWidth: 0, borderBottomWidth: 1, borderBottomColor: '#D1D1D1', alignItems: 'flex-start' },
  dateText: { fontSize: 18, color: '#666' },
  orderStatusBox: { width: 314, padding: 20, borderRightWidth: 1, borderRightColor: '#D1D1D1', justifyContent: 'center' },
  orderStatusBoxMobile: { width: '100%', borderRightWidth: 0, borderBottomWidth: 1, borderBottomColor: '#D1D1D1' },
  productSection: { flex: 1, flexDirection: 'row', padding: 20, alignItems: 'center' },
  productSectionMobile: { flexDirection: 'row', width: '100%', alignItems: 'flex-start' },
  imageBox: { width: 120, height: 131, borderWidth: 1, borderColor: '#D1D1D1', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  imageBoxMobile: { width: 100, height: 110 },
  prodImg: { width: '80%', height: '80%' },
  productDetailBox: { marginLeft: 20, flex: 1 },
  productDetailBoxMobile: { marginLeft: 15 },
  actionBox: { width: 150, padding: 15, gap: 10, justifyContent: 'center' },
  actionBoxMobile: { width: '100%', paddingHorizontal: 20, gap: 10 },
  cardFooter: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderTopWidth: 1, borderTopColor: '#EEE' },
  cardFooterMobile: { flexDirection: 'column', gap: 15 },
  infoLabel: { fontSize: 18, color: '#000', marginBottom: 5 },
  bold: { fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginLeft: 5 },
  statusLabel: { fontSize: 16, fontWeight: '700' },
  prodName: { fontSize: 20, fontWeight: '400', marginBottom: 5 },
  unitDetail: { fontSize: 16, color: '#666' },
  qtyLabel: { fontSize: 18, color: '#181818' },
  footerLink: { color: '#002366', fontWeight: '700', fontSize: 16, textDecorationLine: 'underline' },
  btnModify: { backgroundColor: '#EBF5FF', padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#CEE3F8' },
  modifyText: { color: '#007AFF', fontWeight: '700' },
  btnVacation: { backgroundColor: '#FFF4E5', padding: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#F8E6CE' },
  vacationText: { color: '#FF9500', fontWeight: '700' },

  // MODAL STYLES (RESPONSIVE & WIDER)
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFF', borderRadius: 15, padding: 25 },
  vacationModalContent: { backgroundColor: '#FFF', borderRadius: 15 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 10 },
  modalTitleText: { fontSize: 22, color: '#000', fontWeight: '600' },
  closeX: { fontSize: 24, color: '#000' },
  modalProductName: { fontSize: 18, marginBottom: 20, fontWeight: '500' },
  modifyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  modDate: { width: 120, fontSize: 16 },
  modQtyLabel: { width: 100, fontSize: 16 },
  pickerContainer: { borderWidth: 1, borderColor: '#D1D1D1', borderRadius: 5 },
  picker: { height: 40 },
  qtyActions: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#D1D1D1', borderRadius: 8, height: 40 },
  qtyBtn: { width: 40, alignItems: 'center' },
  qtyBtnText: { fontSize: 20 },
  qtyVal: { paddingHorizontal: 15, fontSize: 16 },
  btnUpdate: { backgroundColor: '#02225D', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 5 },
  btnPause: { backgroundColor: '#02225D', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 5 },
  btnTextWhite: { color: '#FFF', fontWeight: '700', textAlign: 'center' },
  calendarHeaderWide: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F4F4F4', padding: 18, marginTop: 10, borderRadius: 8 },
  calNav: { color: '#666', fontSize: 16 },
  calYearLarge: { fontWeight: '700', fontSize: 22 },
  calMonthLarge: { fontWeight: '700', fontSize: 22 },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 25 },
  calDayHead: { width: '14.28%', textAlign: 'center', color: '#999', marginBottom: 15, fontSize: 15 },
  calDate: { width: '14.28%', height: 60, justifyContent: 'center', alignItems: 'center' },
  calToday: { borderBottomWidth: 4, borderBottomColor: '#007AFF' },
  calDateText: { fontSize: 18 },
  modalFooterBtns: { flexDirection: 'row', marginTop: 35, gap: 12 },
  subModalBody: { flexDirection: 'row', alignItems: 'center', marginVertical: 35, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 35 },
  subModalImg: { width: 70, height: 90, resizeMode: 'contain' },
  cancelLink: { color: 'red', fontWeight: '700', marginRight: 20 },
  historyRow: { paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  historyText: { fontSize: 17, color: '#333' },
  emptyContainer: { padding: 50, alignItems: 'center' },
  emptyText: { color: '#999' }
}); 