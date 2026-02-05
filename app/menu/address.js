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
  Alert,
} from 'react-native';
import { useAuth } from "../../context/AuthContext";
import LogoLoader from "../components/LogoLoader";
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function AddressContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAddresses = async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;

    try {
      setLoading(true);
      const url = `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/shipping_address&customer_id=${user.customer_id}`;
      
      const response = await fetch(url);
      const text = await response.text();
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
      setLoading(false);
    }
  };

  const handleDelete = async (addressId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this address?");
    if (!confirmDelete) return;

    try {
      setLoading(true);
      const payload = {
        customer_id: String(user.customer_id),
        address_id: String(addressId)
      };

      const response = await fetch(`https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/shipping_address.delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      const jsonStart = text.indexOf('{');
      const result = JSON.parse(text.substring(jsonStart));

      if (result.success === 1) {
        // Refresh the list after successful deletion
        fetchAddresses();
      } else {
        alert("Failed to delete address");
      }
    } catch (error) {
      console.error("Delete Error:", error);
      alert("Error deleting address");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAddresses();
  }, [user?.customer_id]);

  const renderAddressCard = (item) => (
    <View key={item.address_id} style={styles.addressWrapper}>
      <View style={styles.addressContainer}>
        <View style={styles.addressInfo}>
          {/* Lowercase Label as seen in image */}
          <Text style={styles.addressLabel}>
            {(item.address_type || "home").toLowerCase()}
          </Text>
          
          {/* Name and Surname */}
          <Text style={styles.userName}>{item.firstname} {item.lastname}</Text>
          
          <Text style={styles.addressDetails}>
            {/* Apartment/Suite line */}
          {item.apartment ? `${item.apartment},\n` : ''}
          {item.address_1},
            {item.block ? `Block: ${item.block},\n` : ''}
             {'\n'}
            
            {/* Main Address and Zip line */}
            {item.address_2 ? `${item.address_2}` : ''}, {item.postcode}
            {'\n'}
            
            {/* City, Province, Country line */}
            {item.city}, {item.zone}, {item.country}
          </Text>
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => router.push({
              pathname: '/screens/AddAddressScreen',
              params: { ...item } 
            })}
          >
            <Text style={styles.buttonText}>EDIT</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={() => handleDelete(item.address_id)}
          >
            <Text style={styles.buttonText}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
     
    </View>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView style={[styles.container, loading && styles.pageWrapperBlurred]}>
        <SootheHeader />
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.contentWrapper}>
            <View style={styles.headerRow}>
              <Text style={styles.pageTitle}>Address Management</Text>
              <TouchableOpacity 
                style={styles.addAddressButton}
                onPress={() => router.push('/screens/AddAddressScreen')}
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
      <LogoLoader visible={loading} message="Processing..." />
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
  pageWrapperBlurred: { opacity: 0.3 },
  scrollContainer: { paddingVertical: 40 },
  
  contentWrapper: { 
    width: 1295, 
    maxWidth: '95%', 
    alignSelf: 'center' ,
    marginTop: 60
  },
  
  headerRow: {
    height: 89,
    width: 1295,
    maxWidth: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40, // Significantly increased gap between header and content
  },
  pageTitle: { 
    fontSize: 26, 
    fontWeight: '700', 
    color: '#000' 
  },
  addAddressButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 125.656,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  addAddressText: { 
    color: '#FFF', 
    fontSize: 15, 
    fontWeight: '600'
  },

  addressList: { width: '100%' },
  addressWrapper: {
    marginBottom: 10,
    alignItems: 'center'
  },
  addressContainer: {
    width: 1300,
    maxWidth: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start', // Align buttons to top-right to match layout
    paddingVertical: 25,
  },
  addressInfo: { flex: 1 },
  addressLabel: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#000', 
    marginBottom: 15, // More space below 'home'
  },
  userName: { 
    fontSize: 16, // Slightly larger for clarity
    color: '#000', 
    marginBottom: 4, 
    
  },
  addressDetails: { 
    fontSize: 15, 
    color: '#000', // Darker text like the image
    lineHeight: 24, // Increased line height for better readability
  },

  actionButtons: { 
    flexDirection: 'row', 
    gap: 15, 
    justifyContent: 'flex-end' 
  },
  editButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonText: { 
    color: '#FFF', 
    fontSize: 14, 
    fontWeight: '700' 
  },
  divider: {
    width: 1300,
    maxWidth: '100%',
    height: 1,
    backgroundColor: '#848484ff',
    marginTop: 10,
  },
  center: { padding: 50, alignItems: 'center' },
  emptyText: { color: '#666', fontSize: 16 }
});