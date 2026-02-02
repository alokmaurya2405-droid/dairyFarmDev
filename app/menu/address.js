import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAuth } from "../../context/AuthContext";
import LogoLoader from "../components/LogoLoader"; // Added Import
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function AddressContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const isMobile = width < 768;

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAddresses = async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;

    try {
      setLoading(true);
      const url = `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/shipping_address&customer_id=${user.customer_id}`;
      
      const response = await fetch(url);
      const text = await response.text();

      // Clean string for PHP warnings
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      const jsonString = text.substring(jsonStart, jsonEnd);
      
      const result = JSON.parse(jsonString);
      
      if (result.success === 1 && Array.isArray(result.data)) {
        setAddresses(result.data);
      } else {
        setAddresses([]);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      setAddresses([]);
    } finally {
      // Small delay can be added here if the loader flickers too fast
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [user?.customer_id]);

  const renderAddressCard = (item) => (
    <View key={item.address_id} style={styles.addressContainer}>
      <View style={styles.addressInfo}>
        <Text style={styles.addressLabel}>
          {(item.address_type || "HOME").toUpperCase()}
        </Text>
        <Text style={styles.userName}>{item.firstname} {item.lastname}</Text>
        <Text style={styles.addressDetails}>
          {item.address_1}, {item.address_2}{'\n'}
          {item.city}, {item.zone}, {item.country} - {item.postcode}
        </Text>
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.editButton}>
          <Text style={styles.buttonText}>EDIT</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton}>
          <Text style={styles.buttonText}>DELETE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      {/* Blurred wrapper when loading */}
      <SafeAreaView style={[styles.container, loading && styles.pageWrapperBlurred]}>
        <SootheHeader />
        
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.contentWrapper}>
            <View style={styles.headerRow}>
              <Text style={styles.pageTitle}>Address Management</Text>
              <TouchableOpacity 
                style={styles.addAddressButton}
                onPress={() => router.push('/screens/AddAddressPage')}
              >
                <Text style={styles.addAddressText}>ADD ADDRESS</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.addressList}>
              {!loading && addresses.length > 0 ? (
                addresses.map(renderAddressCard)
              ) : !loading && (
                <View style={styles.center}>
                  <Text style={styles.emptyText}>No addresses found.</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Full-screen Logo Loader */}
      <LogoLoader visible={loading} message="Fetching addresses..." />
    </View>
  );
}

export default function AddressScreen() {
  return (
    <ProtectedRoute>
      <AddressContent />
    </ProtectedRoute>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1 },
  pageWrapperBlurred: {
    opacity: 0.3,
  },
  scrollContainer: { paddingVertical: 40, paddingHorizontal: 20 },
  contentWrapper: { width: '100%', maxWidth: 1200, alignSelf: 'center' },
  center: { padding: 50, alignItems: 'center', justifyContent: 'center' },
  
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
    flexWrap: 'wrap',
    gap: 15
  },
  pageTitle: { fontSize: 24, fontWeight: '700', color: '#000' },
  addAddressButton: {
    backgroundColor: '#02225D',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  addAddressText: { color: '#FFF', fontSize: 13, fontWeight: '700' },

  addressList: { width: '100%' },
  addressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexWrap: 'wrap',
    gap: 20
  },
  addressInfo: { flex: 1, minWidth: 280 },
  addressLabel: { fontSize: 18, fontWeight: '700', color: '#000', marginBottom: 10 },
  userName: { fontSize: 14, color: '#333', marginBottom: 4, fontWeight: '600' },
  addressDetails: { fontSize: 14, color: '#666', lineHeight: 20 },

  actionButtons: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  editButton: {
    backgroundColor: '#02225D',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    minWidth: 90,
    alignItems: 'center'
  },
  deleteButton: {
    backgroundColor: '#02225D',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    minWidth: 90,
    alignItems: 'center'
  },
  buttonText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  emptyText: { textAlign: 'center', color: '#666', fontSize: 16 }
});