import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from 'react-native';

// 1. Import your Auth hooks and Protection component
import { useAuth } from '../../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';

function OrderManagementContent() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  // 2. Access the real logged-in user
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [productImages, setProductImages] = useState({});

  const fetchData = useCallback(async () => {
    // 3. Safety check: Don't fetch if user ID is missing
    const customerId = user?.customer_id;
    if (!customerId || customerId === "undefined") return;

    try {
      setLoading(true);
      const [orderRes, productRes] = await Promise.all([
        fetch('https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/order.orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // 4. Use the dynamic customerId from AuthContext
          body: JSON.stringify({ customer_id: String(customerId) }),
        }),
        fetch('https://sootheorganics.in/index.php?route=extension/mstore/product&category=&currency=INR&lang=gr')
      ]);

      const orderText = await orderRes.text();
      const productJson = await productRes.json();

      // Handle Product Images
      const imageMap = {};
      if (productJson.success == 1 && productJson.data) {
        productJson.data.forEach(prod => {
          imageMap[prod.name.toLowerCase().trim()] = prod.image;
        });
        setProductImages(imageMap);
      }

      // Handle Orders (Parsing safe JSON for PHP warnings)
      const jsonStart = orderText.indexOf('{');
      if (jsonStart !== -1) {
        const result = JSON.parse(orderText.substring(jsonStart));
        if (result.success == 1) {
          const list = result.data?.orders || result.data || [];
          setItems(Array.isArray(list) ? list : []);
        }
      }
    } catch (e) {
      console.error("Fetch Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]); // Add user as dependency

  useEffect(() => {
    if (user) fetchData();
  }, [fetchData, user]);

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6779ff" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.wrapper, { padding: isDesktop ? 50 : 15 }]}
      refreshControl={
        <RefreshControl 
          refreshing={refreshing} 
          onRefresh={() => { setRefreshing(true); fetchData(); }} 
        />
      }
    >
      <Text style={[styles.pageTitle, { textAlign: isDesktop ? 'left' : 'center' }]}>
        Order Management
      </Text>

      {items.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No orders found.</Text>
        </View>
      ) : (
        items.map((item, index) => {
          const status = item.order_status?.trim() || item.status?.trim() || 'Pause';
          const isProcessing = status.toLowerCase() === 'processing';
          
          const productName = item.product_name || 'A2 Gir Cow Milk';
          const imageUri = productImages[productName.toLowerCase().trim()] || 'https://via.placeholder.com/150';
          const displayDate = item.date_added ? item.date_added.split(' ')[0] : 'N/A';

          return (
            <View key={item.order_id || index} style={[styles.card, { flexDirection: isDesktop ? 'row' : 'column' }]}>
              {/* DATE SECTION */}
              <View style={[styles.colDate, { width: isDesktop ? 140 : '100%', borderBottomWidth: isDesktop ? 0 : 1 }]}>
                <Text style={styles.dateText}>{displayDate}</Text>
              </View>

              {/* INFO SECTION */}
              <View style={[styles.colInfo, { 
                width: isDesktop ? 280 : '100%', 
                borderLeftWidth: isDesktop ? 1 : 0,
                paddingHorizontal: isDesktop ? 30 : 0,
                marginVertical: isDesktop ? 0 : 20,
                borderBottomWidth: isDesktop ? 0 : 1,
                paddingBottom: isDesktop ? 0 : 20
              }]}>
                <Text style={styles.label}>Order No. : <Text style={styles.bold}>{item.order_id}</Text></Text>
                <Text style={styles.label}>Total: <Text style={styles.bold}>{item.total}</Text></Text>
                <View style={styles.statusRow}>
                  <Text style={styles.label}>Status:</Text>
                  <View style={[styles.statusBadge, isProcessing ? styles.processing : styles.pause]}>
                    <Text style={styles.statusText}>{status}</Text>
                  </View>
                </View>
              </View>

              {/* PRODUCT SECTION */}
              <View style={[styles.colProduct, { 
                borderLeftWidth: isDesktop ? 1 : 0,
                paddingLeft: isDesktop ? 30 : 0,
                flexDirection: width < 400 ? 'column' : 'row' 
              }]}>
                <View style={styles.imageBox}>
                  <Image source={{ uri: imageUri }} resizeMode="contain" style={styles.image} />
                </View>

                <View style={styles.productInfo}>
                  <Text style={styles.productNameText}>{productName}</Text>
                  <Text style={styles.subText}>{item.description || '90.00 x 1 | Daily'}</Text>
                  <Text style={styles.subText}>Start Date: {item.start_date || displayDate}</Text>

                  <View style={styles.footerRow}>
                    <Text style={styles.label}>Total Qty: <Text style={styles.bold}>{item.products_count || '1'}</Text></Text>
                    <Text style={styles.label}>Total: <Text style={styles.bold}>{item.total}</Text></Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

// 5. Wrap the export with ProtectedRoute
export default function OrderManagement() {
  return (
    <ProtectedRoute>
      <OrderManagementContent />
    </ProtectedRoute>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdfdfd' },

  wrapper: {
    maxWidth: 1280,              // ⬆ slightly wider on desktop
    alignSelf: 'center',
    width: '100%',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  pageTitle: {
    fontSize: 32,                // ⬆ was 28
    fontWeight: '700',
    marginBottom: 40,            // ⬆ more breathing room
    color: '#000',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 26,            // ⬆ was 20
    borderWidth: 1,
    borderColor: '#c8c8c8',
    padding: 32,                 // ⬆ was 24
    marginBottom: 32,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0px 6px 16px rgba(0,0,0,0.06)' },
    }),
  },

  colDate: {
    borderColor: '#c8c8c8',
    paddingBottom: 12,
  },

  colInfo: {
    borderColor: '#c8c8c8',
  },

  colProduct: {
    flex: 1,
    borderColor: '#c8c8c8',
  },

  dateText: {
    color: '#888',
    fontSize: 18,                // ⬆ was 16
    fontWeight: '500',
  },

  label: {
    fontSize: 17,                // ⬆ was 16
    color: '#444',
    marginBottom: 10,
  },

  bold: {
    fontWeight: '500',
    color: '#000000',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },

  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 12,
  },

  statusText: {
    fontSize: 14,                // ⬆ was 13
    fontWeight: '700',
  },

  pause: {
    backgroundColor: '#f0f0f0',
  },

  processing: {
    backgroundColor: '#e8f5e9',
  },

  imageBox: {
    width: 120,                  // ⬆ was 100
    height: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#c8c8c8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 24,
  },

  image: {
    width: '90%',                // ⬆ was 85%
    height: '90%',
  },

  productInfo: {
    flex: 1,
  },

  productNameText: {
    fontSize: 20,                // ⬆ was 18
    fontWeight: '600',
    marginBottom: 6,
    color: '#3f3f3f',
  },

  subText: {
    fontSize: 15,                // ⬆ was 14
    color: '#777',
    marginBottom: 6,
  },

  footerRow: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#f3f3f3',
  },
});
