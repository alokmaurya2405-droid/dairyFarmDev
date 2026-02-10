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
  Platform,
} from 'react-native';
import { useAuth } from "../../context/AuthContext";
import LogoLoader from "../components/LogoLoader";
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function AddressContent() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { user } = useAuth();

  // RESPONSIVE BREAKPOINTS
  const isVerySmall = width < 380; // Very small phones
  const isSmall = width < 480; // Small phones
  const isMobile = width < 768; // Phones
  const isTablet = width >= 768 && width < 1024; // Tablets
  const isDesktop = width >= 1024; // Desktop
  const isLargeDesktop = width >= 1280; // Large screens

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
    <View key={item.address_id} style={[
      styles.addressWrapper,
      isMobile && styles.addressWrapperMobile,
      isVerySmall && styles.addressWrapperVerySmall
    ]}>
      <View style={[
        styles.addressContainer,
        isMobile && styles.addressContainerMobile,
        isTablet && styles.addressContainerTablet,
        isVerySmall && styles.addressContainerVerySmall
      ]}>
        <View style={[
          styles.addressInfo,
          isMobile && styles.addressInfoMobile,
          isVerySmall && styles.addressInfoVerySmall
        ]}>
          {/* Lowercase Label as seen in image */}
          <Text style={[
            styles.addressLabel,
            isMobile && styles.addressLabelMobile,
            isVerySmall && styles.addressLabelVerySmall
          ]}>
            {(item.address_type || "home").toLowerCase()}
          </Text>
          
          {/* Name and Surname */}
          <Text style={[
            styles.userName,
            isMobile && styles.userNameMobile,
            isVerySmall && styles.userNameVerySmall
          ]}>{item.firstname} {item.lastname}</Text>
          
          <Text style={[
            styles.addressDetails,
            isMobile && styles.addressDetailsMobile,
            isVerySmall && styles.addressDetailsVerySmall
          ]}>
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
        
        <View style={[
          styles.actionButtons,
          isMobile && styles.actionButtonsMobile,
          isVerySmall && styles.actionButtonsVerySmall
        ]}>
          <TouchableOpacity 
            style={[
              styles.editButton,
              isMobile && styles.editButtonMobile,
              isVerySmall && styles.editButtonVerySmall
            ]}
            onPress={() => router.push({
              pathname: '/screens/AddAddressScreen',
              params: { ...item } 
            })}
          >
            <Text style={[
              styles.buttonText,
              isMobile && styles.buttonTextMobile,
              isVerySmall && styles.buttonTextVerySmall
            ]}>EDIT</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.deleteButton,
              isMobile && styles.deleteButtonMobile,
              isVerySmall && styles.deleteButtonVerySmall
            ]} 
            onPress={() => handleDelete(item.address_id)}
          >
            <Text style={[
              styles.buttonText,
              isMobile && styles.buttonTextMobile,
              isVerySmall && styles.buttonTextVerySmall
            ]}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={[
        styles.divider,
        isMobile && styles.dividerMobile,
        isVerySmall && styles.dividerVerySmall
      ]} />
    </View>
  );

  return (
    <View style={styles.root}>
      <SafeAreaView style={[styles.container, loading && styles.pageWrapperBlurred]}>
        {/* FIX: Header inside ScrollView but with its own container */}
        <ScrollView 
          contentContainerStyle={[
            styles.scrollContainer,
            isMobile && styles.scrollContainerMobile,
            isTablet && styles.scrollContainerTablet,
            isVerySmall && styles.scrollContainerVerySmall
          ]}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={[]} // No sticky header
        >
          {/* Header in its own container */}
          <View style={styles.headerContainer}>
            <SootheHeader />
          </View>
          
          <View style={[
            styles.contentWrapper,
            isMobile && styles.contentWrapperMobile,
            isTablet && styles.contentWrapperTablet,
            isVerySmall && styles.contentWrapperVerySmall
          ]}>
            <View style={[
              styles.headerRow,
              isMobile && styles.headerRowMobile,
              isTablet && styles.headerRowTablet,
              isVerySmall && styles.headerRowVerySmall
            ]}>
              <Text style={[
                styles.pageTitle,
                isMobile && styles.pageTitleMobile,
                isTablet && styles.pageTitleTablet,
                isVerySmall && styles.pageTitleVerySmall
              ]}>Address Management</Text>
              <TouchableOpacity 
                style={[
                  styles.addAddressButton,
                  isMobile && styles.addAddressButtonMobile,
                  isTablet && styles.addAddressButtonTablet,
                  isVerySmall && styles.addAddressButtonVerySmall
                ]}
                onPress={() => router.push('/screens/AddAddressScreen')}
              >
                <Text style={[
                  styles.addAddressText,
                  isMobile && styles.addAddressTextMobile,
                  isVerySmall && styles.addAddressTextVerySmall
                ]}>ADD ADDRESS</Text>
              </TouchableOpacity>
            </View>

            <View style={[
              styles.addressList,
              isMobile && styles.addressListMobile
            ]}>
              {!loading && addresses.length > 0 ? (
                addresses.map(renderAddressCard)
              ) : !loading && (
                <View style={[
                  styles.center,
                  isMobile && styles.centerMobile
                ]}>
                  <Text style={[
                    styles.emptyText,
                    isMobile && styles.emptyTextMobile,
                    isVerySmall && styles.emptyTextVerySmall
                  ]}>No addresses found.</Text>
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
  root: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' 
  },
  container: { 
    flex: 1 
  },
  pageWrapperBlurred: { 
    opacity: 0.3 
  },
  
  // Scroll container
  scrollContainer: { 
    paddingBottom: 40,
    paddingTop: 0 // No top padding since header is inside
  },
  scrollContainerMobile: {
    paddingBottom: 30
  },
  scrollContainerTablet: {
    paddingBottom: 35
  },
  scrollContainerVerySmall: {
    paddingBottom: 20
  },
  
  // Header container to isolate SootheHeader styling
  headerContainer: {
    width: '100%',
    ...Platform.select({
      web: {
        position: 'relative', // Not fixed
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000
      }
    })
  },
  
  // Content wrapper
  contentWrapper: { 
    width: 1295, 
    maxWidth: '95%', 
    alignSelf: 'center',
    marginTop: 20 // Reduced since header is in scroll view
  },
  contentWrapperMobile: {
    width: '100%',
    maxWidth: '100%',
    paddingHorizontal: 15,
    marginTop: 15
  },
  contentWrapperTablet: {
    width: '100%',
    maxWidth: '95%',
    paddingHorizontal: 25
  },
  contentWrapperVerySmall: {
    paddingHorizontal: 10,
    marginTop: 10
  },
  
  // Header row
  headerRow: {
    height: 89,
    width: 1295,
    maxWidth: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  headerRowMobile: {
    height: 'auto',
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: 25,
    gap: 15
  },
  headerRowTablet: {
    height: 'auto',
    marginBottom: 30
  },
  headerRowVerySmall: {
    marginBottom: 20,
    gap: 12
  },
  
  pageTitle: { 
    fontSize: 26, 
    fontWeight: '700', 
    color: '#000' 
  },
  pageTitleMobile: {
    fontSize: 22
  },
  pageTitleTablet: {
    fontSize: 24
  },
  pageTitleVerySmall: {
    fontSize: 20
  },
  
  addAddressButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 125.656,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  addAddressButtonMobile: {
    width: '100%',
    height: 44,
    maxWidth: 200
  },
  addAddressButtonTablet: {
    width: 140,
    height: 45
  },
  addAddressButtonVerySmall: {
    height: 40,
    width: '100%',
    maxWidth: 180
  },
  
  addAddressText: { 
    color: '#FFF', 
    fontSize: 15, 
    fontWeight: '600'
  },
  addAddressTextMobile: {
    fontSize: 14
  },
  addAddressTextVerySmall: {
    fontSize: 13
  },

  // Address list
  addressList: { 
    width: '100%' 
  },
  addressListMobile: {
    width: '100%'
  },
  
  // Address wrapper
  addressWrapper: {
    marginBottom: 10,
    alignItems: 'center'
  },
  addressWrapperMobile: {
    width: '100%',
    marginBottom: 15
  },
  addressWrapperVerySmall: {
    marginBottom: 12
  },
  
  // Address container
  addressContainer: {
    width: 1300,
    maxWidth: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 25,
  },
  addressContainerMobile: {
    flexDirection: 'column',
    width: '100%',
    paddingVertical: 20,
    gap: 15
  },
  addressContainerTablet: {
    width: '100%',
    paddingVertical: 22
  },
  addressContainerVerySmall: {
    paddingVertical: 15,
    gap: 12
  },
  
  // Address info
  addressInfo: { 
    flex: 1 
  },
  addressInfoMobile: {
    width: '100%',
    marginBottom: 10
  },
  addressInfoVerySmall: {
    marginBottom: 8
  },
  
  addressLabel: { 
    fontSize: 20, 
    fontWeight: '600', 
    color: '#000', 
    marginBottom: 15,
  },
  addressLabelMobile: {
    fontSize: 18,
    marginBottom: 12
  },
  addressLabelVerySmall: {
    fontSize: 16,
    marginBottom: 10
  },
  
  userName: { 
    fontSize: 16,
    color: '#000', 
    marginBottom: 4, 
  },
  userNameMobile: {
    fontSize: 15,
    marginBottom: 3
  },
  userNameVerySmall: {
    fontSize: 14
  },
  
  addressDetails: { 
    fontSize: 15, 
    color: '#000',
    lineHeight: 24,
  },
  addressDetailsMobile: {
    fontSize: 14,
    lineHeight: 22
  },
  addressDetailsVerySmall: {
    fontSize: 13,
    lineHeight: 20
  },

  // Action buttons
  actionButtons: { 
    flexDirection: 'row', 
    gap: 15, 
    justifyContent: 'flex-end' 
  },
  actionButtonsMobile: {
    width: '100%',
    justifyContent: 'space-between',
    gap: 10
  },
  actionButtonsVerySmall: {
    gap: 8
  },
  
  editButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  editButtonMobile: {
    width: '48%',
    height: 44
  },
  editButtonVerySmall: {
    height: 40,
    width: '48%'
  },
  
  deleteButton: {
    backgroundColor: '#02225D',
    height: 47,
    width: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  deleteButtonMobile: {
    width: '48%',
    height: 44
  },
  deleteButtonVerySmall: {
    height: 40,
    width: '48%'
  },
  
  buttonText: { 
    color: '#FFF', 
    fontSize: 14, 
    fontWeight: '700' 
  },
  buttonTextMobile: {
    fontSize: 13
  },
  buttonTextVerySmall: {
    fontSize: 12
  },
  
  divider: {
    width: 1300,
    maxWidth: '100%',
    height: 1,
    backgroundColor: '#848484ff',
    marginTop: 10,
  },
  dividerMobile: {
    width: '100%',
    marginTop: 15
  },
  dividerVerySmall: {
    marginTop: 12
  },
  
  center: { 
    padding: 50, 
    alignItems: 'center' 
  },
  centerMobile: {
    padding: 30
  },
  
  emptyText: { 
    color: '#666', 
    fontSize: 16 
  },
  emptyTextMobile: {
    fontSize: 15
  },
  emptyTextVerySmall: {
    fontSize: 14
  }
});