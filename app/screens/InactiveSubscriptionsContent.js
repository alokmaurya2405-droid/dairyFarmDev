import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  Image,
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
import { fetchCancelledSubscriptions } from '../services/api';

const formatToDDMMYYYY = (dateStr) => {
  if (!dateStr) return 'N/A';
  const parts = dateStr.split(' ')[0].split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateStr;
};

function InactiveSubscriptionsContent() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = windowWidth >= 1300;

  const { user, isLoading: authLoading } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deliveryInstruction, setDeliveryInstruction] = useState('');

  const loadData = useCallback(async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;
    setLoading(true);
    try {
      const data = await fetchCancelledSubscriptions(user.customer_id);
      setSubscriptions(Array.isArray(data) ? data : []);
    } catch (e) {
      setSubscriptions([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { if (user) loadData(); }, [loadData, user]);

  const calculateTotal = () => {
    return subscriptions.reduce((sum, item) => sum + parseFloat(item.total || 0), 0).toFixed(2);
  };

  const renderCard = (item) => {
    const dateAdded = formatToDDMMYYYY(item.date_added);
    const lineItem = item?.line_items?.[0] || {};
    const qty = lineItem.quantity || item.quantity || '0';
    const totalAmount = parseFloat(item.total || 0).toFixed(2);

    return (
      <View key={item.subscription_id || item.order_id} style={[styles.card, !isDesktop && styles.cardMobile]}>
        {/* Date Box: 229.422px */}
        <View style={[styles.dateBox, !isDesktop && styles.fullWidthMobile]}>
          <Text style={styles.dateText}>{dateAdded}</Text>
        </View>

        {/* Order Info Box: 361.688px */}
        <View style={[styles.orderInfoBox, !isDesktop && styles.fullWidthMobile]}>
          <Text style={styles.labelFont}>Order No. : <Text style={styles.bold}>{item.order_id}</Text></Text>
          <Text style={styles.labelFont}>Total: <Text style={styles.bold}> {totalAmount}</Text></Text>
          <View style={styles.statusRow}>
            <Text style={styles.labelFont}>Status: </Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusLabel}>Cancelled</Text>
            </View>
          </View>
        </View>

        {/* Image + Label Box: 661.391px */}
        <View style={[styles.imageLabelBox, !isDesktop && styles.imageLabelBoxMobile]}>
          <View style={styles.imageBox}>
            <Image
              source={item.image ? { uri: item.image } : require('../../assets/images/milk.png')}
              style={styles.prodImg}
              resizeMode="contain"
            />
          </View>
          <View style={styles.textColumn}>
            <Text style={styles.prodName}>{lineItem.name || 'Product'}</Text>
            <Text style={styles.unitDetail}>{lineItem.price || item.price} x {qty} | {item.frequency || 'Daily'}</Text>
            <Text style={styles.unitDetail}>Start Date: {formatToDDMMYYYY(item.start_date || item.date_added)}</Text>
            <Text style={[styles.labelFont, { marginTop: 10 }]}>Total Qty: <Text style={styles.bold}>{qty}</Text></Text>
            <Text style={styles.labelFont}>Total: <Text style={styles.bold}>{totalAmount}</Text></Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
      {/* HEADER STAYS OUTSIDE THE CENTERED SCROLL VIEW CONTENT */}
     
      
      <ScrollView style={{ flex: 1 }}>
         <SootheHeader />
        <View style={styles.centeredWrapper}>
          <View style={[styles.headerRow, !isDesktop && styles.headerRowMobile]}>
            <Text style={styles.title}>Inactive Subscriptions List</Text>
            <TouchableOpacity style={styles.toggleBtn} onPress={() => router.push('/screens/ActiveSubscriptions')}>
              <Text style={styles.toggleBtnText}>ACTIVE SUBSCRIPTIONS LIST</Text>
            </TouchableOpacity>
          </View>

          {subscriptions.length === 0 && !loading ? (
            <View style={styles.emptyContainer}><Text style={styles.emptyText}>No inactive subscriptions found.</Text></View>
          ) : (
            subscriptions.map(renderCard)
          )}

          {subscriptions.length > 0 && (
            <View style={[styles.summaryContainer, !isDesktop && styles.fullWidthMobile]}>
              <Text style={styles.sectionHeading}>Delivery Instruction</Text>
              <TextInput
                style={styles.instructionInput}
                placeholder="Enter instructions..."
                value={deliveryInstruction}
                onChangeText={setDeliveryInstruction}
                multiline
              />
              <View style={styles.orderSummaryBox}>
                <Text style={styles.sectionHeading}>Order Summary</Text>
                <View style={styles.summaryRow}><Text style={styles.sumLabel}>Subtotal</Text><Text style={styles.sumVal}>{calculateTotal()}</Text></View>
                <View style={[styles.summaryRow, styles.borderTop]}><Text style={styles.sumBold}>Total</Text><Text style={styles.sumBold}>{calculateTotal()}</Text></View>
              </View>
              <TouchableOpacity style={styles.placeOrderBtn}>
                <Text style={styles.placeOrderText}>RE-ORDER SUBSCRIPTIONS</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
      <LogoLoader visible={loading} />
    </SafeAreaView>
  );
}

export default function InactiveSubscriptions() {
  return <ProtectedRoute><InactiveSubscriptionsContent /></ProtectedRoute>;
}

const styles = StyleSheet.create({
  centeredWrapper: {
    alignItems: 'center', // Centering content only, not the header
    paddingVertical: 40,
    width: '100%',
  },
  headerRow: { 
    width: 1284.5, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 30, 
    marginTop: 20 
  },
  headerRowMobile: { width: '90%', flexDirection: 'column', alignItems: 'flex-start', gap: 15 },
  title: { fontSize: 24, fontWeight: '700', color: '#000' },
  toggleBtn: { backgroundColor: '#002366', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  toggleBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },

  // --- CARD DIMENSIONS ---
  card: {
    width: 1284.5,
    height: 228,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D1D1',
    paddingVertical: 25,
    flexDirection: 'row',
    marginBottom: 25,
  },
  cardMobile: {
    width: '95%',
    height: 'auto',
    flexDirection: 'column',
    paddingVertical: 15,
  },

  // --- DATE BOX ---
  dateBox: {
    width: 229.422,
    height: 151,
    borderRightWidth: 1,
    borderRightColor: '#D1D1D1',
    paddingHorizontal: 15,
  },
  dateText: { color: '#6D6D6D', fontSize: 16, height: 24 },

  // --- ORDER INFO BOX ---
  orderInfoBox: {
    width: 361.688,
    height: 151,
    borderRightWidth: 1,
    borderRightColor: '#D1D1D1',
    paddingHorizontal: 15,
  },
  labelFont: { color: '#000000', fontSize: 18, minHeight: 26, marginBottom: 5 },
  bold: { fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusBadge: { backgroundColor: '#f2dede', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  statusLabel: { color: '#d9534f', fontSize: 14, fontWeight: 'bold' },

  // --- IMAGE + LABEL BOX ---
  imageLabelBox: {
    width: 661.391,
    height: 151,
    flexDirection: 'row',
    paddingHorizontal: 15,
  },
  imageLabelBoxMobile: { width: '100%', height: 'auto', marginTop: 15, borderTopWidth: 1, borderTopColor: '#D1D1D1', paddingTop: 15 },
  imageBox: {
    width: 120,
    height: 131,
    borderWidth: 1,
    borderColor: '#D1D1D1',
    justifyContent: 'center',
    alignItems: 'center'
  },
  prodImg: { width: '80%', height: '80%' },
  textColumn: { marginLeft: 20, flex: 1 },
  prodName: { fontSize: 18, fontWeight: '700', color: '#000', marginBottom: 5 },
  unitDetail: { fontSize: 14, color: '#6D6D6D' },

  fullWidthMobile: { width: '100%', height: 'auto', borderRightWidth: 0, borderBottomWidth: 1, borderBottomColor: '#D1D1D1', paddingBottom: 10, marginBottom: 10 },
  
  summaryContainer: { width: 1284.5, marginTop: 40, paddingHorizontal: 15 },
  sectionHeading: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  instructionInput: { borderWidth: 1, borderColor: '#D1D1D1', borderRadius: 8, padding: 15, height: 100, textAlignVertical: 'top' },
  orderSummaryBox: { marginTop: 40 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  borderTop: { borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 20 },
  sumLabel: { fontSize: 18, color: '#666' },
  sumVal: { fontSize: 18, color: '#000' },
  sumBold: { fontSize: 20, fontWeight: 'bold' },
  placeOrderBtn: { backgroundColor: '#002366', paddingVertical: 20, borderRadius: 10, alignItems: 'center', marginTop: 40 },
  placeOrderText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  emptyContainer: { padding: 100 },
  emptyText: { fontSize: 18, color: '#999' }
});