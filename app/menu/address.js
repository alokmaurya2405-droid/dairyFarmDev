import { useRouter } from 'expo-router';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

// Mock data based on your screenshot
const ADDRESSES = [
  {
    id: '1',
    label: 'home',
    name: 'Test Test2',
    details: '201,\n201 Aditya Arcade, opp. Karnavati PagarKha, choice restaurant lane, Swastik char rasta, Chimanlal Girdharlal Rd, Shrimali Societ, 380009\nAhmedabad, Gujarat, India'
  },
  {
    id: '2',
    label: 'home',
    name: 'Test Test2',
    details: '402,\n402, Corporate House, Ashram Rd, nr. Dinesh Hall, nr. Income Tax, Shreyas Colony, Navrangpura, Ahmedabad, Gujarat 380009, India, 380009\nAhmedabad, Gujarat, India'
  }
];

function AddressContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const renderAddressCard = (address) => (
    <View key={address.id} style={styles.addressContainer}>
      <View style={styles.addressInfo}>
        <Text style={styles.addressLabel}>{address.label}</Text>
        <Text style={styles.userName}>{address.name}</Text>
        <Text style={styles.addressDetails}>{address.details}</Text>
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
    <SafeAreaView style={styles.container}>
      <SootheHeader />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.contentWrapper}>
          <View style={styles.headerRow}>
            <Text style={styles.pageTitle}>Address Management</Text>
            <TouchableOpacity style={styles.addAddressButton}>
              <Text style={styles.addAddressText}>ADD ADDRESS</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.addressList}>
            {ADDRESSES.map(renderAddressCard)}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContainer: { paddingVertical: 40, paddingHorizontal: 20, alignItems: 'center' },
  contentWrapper: { width: '100%', maxWidth: 1200 },
  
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

  addressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexWrap: 'wrap',
    gap: 20
  },
  addressInfo: { flex: 1, minWidth: 300 },
  addressLabel: { fontSize: 18, fontWeight: '700', color: '#000', marginBottom: 10 },
  userName: { fontSize: 14, color: '#333', marginBottom: 4 },
  addressDetails: { fontSize: 14, color: '#666', lineHeight: 20 },

  actionButtons: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  editButton: {
    backgroundColor: '#02225D',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center'
  },
  deleteButton: {
    backgroundColor: '#02225D',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center'
  },
  buttonText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
});