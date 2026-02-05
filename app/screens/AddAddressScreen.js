

// import React, { useState, useEffect } from 'react';
// import {
//   StyleSheet,
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   SafeAreaView,
//   useWindowDimensions,
//   ActivityIndicator,
//   Alert,
//   Modal
// } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import SootheHeader from '../components/SootheHeader';
// import { useAuth } from '../../context/AuthContext';
// import { useRouter } from 'expo-router';

// const NAVY = "#001F54";
// const BORDER_GREY = "#9a9a9a";
// const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/';

// export default function AddAddressScreen() {
//   const { width: windowWidth } = useWindowDimensions();
//   const { user } = useAuth();
//   const router = useRouter();
//   const isSmallDevice = windowWidth < 768;

//   const [addressType, setAddressType] = useState('home');
//   const [countries, setCountries] = useState([]);
//   const [states, setStates] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [loadingStates, setLoadingStates] = useState(false);
  
//   // Custom Popup State
//   const [showLocationPopup, setShowLocationPopup] = useState(false);

//   const [formData, setFormData] = useState({
//     firstName: '',
//     lastName: '',
//     countryId: '99',
//     zoneId: '',
//     city: '',
//     apartment: '',
//     address: '',
//     zip: '',
//     address2: '',
//     latitude: 0, 
//     longitude: 0,
//   });

//   useEffect(() => {
//     const initializeData = async () => {
//       try {
//         setLoading(true);
//         // Pre-fill from AuthContext (normalized as per your login logic)
//         if (user) {
//           setFormData(prev => ({
//             ...prev,
//             firstName: user.firstname || '',
//             lastName: user.lastname || '',
//             city: user.city || '',
//           }));
//         }

//         const res = await fetch(`${BASE_URL}shipping_address.countries`);
//         const text = await res.text();
//         const jsonStart = text.indexOf('{');
//         if (jsonStart !== -1) {
//           const json = JSON.parse(text.substring(jsonStart));
//           if (json.success === 1) setCountries(json.data || []);
//         }
//       } catch (err) {
//         console.error("Init Error:", err);
//       } finally {
//         setLoading(false);
//       }
//     };
//     initializeData();
//   }, [user]);

//   useEffect(() => {
//     const fetchStates = async () => {
//       if (!formData.countryId) return;
//       setLoadingStates(true);
//       try {
//         const res = await fetch(`${BASE_URL}shipping_address.states&countryId=${formData.countryId}&lang=en&currency=INR`);
//         const text = await res.text();
//         const jsonStart = text.indexOf('{');
//         if (jsonStart !== -1) {
//           const json = JSON.parse(text.substring(jsonStart));
//           if (json.success === 1) {
//             setStates(json.data || []);
//             if (formData.countryId === '99') {
//               const gujarat = json.data.find(s => s.name.toLowerCase().includes('gujarat'));
//               setFormData(prev => ({ ...prev, zoneId: gujarat ? gujarat.zone_id : json.data[0]?.zone_id }));
//             } else {
//               setFormData(prev => ({ ...prev, zoneId: json.data[0]?.zone_id }));
//             }
//           }
//         }
//       } catch (err) {
//         console.error("States Error:", err);
//       } finally {
//         setLoadingStates(false);
//       }
//     };
//     fetchStates();
//   }, [formData.countryId]);

//   const handleSaveAddress = async () => {
//     // 1. Validation for empty fields
//     if (!formData.firstName || !formData.lastName || !formData.address || !formData.zip || !formData.city) {
//       Alert.alert("Required Fields", "Please complete the First Name, Last Name, City, Address, and Zip Code.");
//       return;
//     }

//     // 2. Validation for Location Selection (triggers custom popup)
//     if (formData.latitude === 0 || formData.longitude === 0) {
//       setShowLocationPopup(true);
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const payload = {
//         zone_id: String(formData.zoneId),
//         country_id: String(formData.countryId),
//         address_1: formData.address,
//         address_2: formData.address2 || "", 
//         company: "",
//         postcode: formData.zip,
//         city: formData.city,
//         firstname: formData.firstName,
//         lastname: formData.lastName,
//         customer_id: String(user?.customer_id),
//         address_type: addressType.toLowerCase(),
//         address_id: "", 
//         block: "",
//         apartment: formData.apartment,
//         gst_no: "",
//         latitude: formData.latitude,
//         longitude: formData.longitude,
//         location: ""
//       };

//       const response = await fetch(`${BASE_URL}shipping_address.update`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(payload)
//       });

//       const text = await response.text();
//       const jsonStart = text.indexOf('{');
//       if (jsonStart === -1) throw new Error("Invalid Server Response");
      
//       const result = JSON.parse(text.substring(jsonStart));

//       if (result.success === 1) {
//         Alert.alert("Success", "Address added successfully");
//         router.push('/menu/address');
//       } else {
//         Alert.alert("Error", result.error?.[0] || "Failed to save address");
//       }
//     } catch (error) {
//       console.error("Save Address Error:", error);
//       Alert.alert("Error", "Something went wrong. Please try again.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const renderInput = (label, placeholder, key, isHalf = true) => (
//     <View style={[styles.inputContainer, !isSmallDevice && isHalf ? { width: '49%' } : { width: '100%' }]}>
//       <Text style={styles.fieldLabel}>{label}</Text>
//       <TextInput
//         style={styles.fieldInput}
//         placeholder={placeholder}
//         placeholderTextColor="#9CA3AF"
//         value={formData[key]}
//         onChangeText={(txt) => setFormData({ ...formData, [key]: txt })}
//       />
//     </View>
//   );

//   if (loading) return <ActivityIndicator size="large" color={NAVY} style={{ marginTop: 50 }} />;

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Custom Location Validation Modal */}
//       <Modal visible={showLocationPopup} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalText}>Please select location.</Text>
//             <TouchableOpacity 
//               style={styles.modalButton} 
//               onPress={() => setShowLocationPopup(false)}
//             >
//               <Text style={styles.modalButtonText}>OK, GOT IT</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       <SootheHeader />
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         <View style={styles.mainWrapper}>
//           <View style={styles.titleBox}><Text style={styles.mainTitle}>Fill Address Details</Text></View>

//           {/* Map Section */}
//           <View style={styles.centeredMapSection}>
//             <View style={styles.mapInnerWrapper}>
//               <View style={styles.selectLocationLabelBox}><Text style={styles.selectLocationText}>Select Location</Text></View>
//               <TextInput style={styles.locationInput} placeholder="Enter a location" placeholderTextColor="#9CA3AF" />
//               <View style={styles.mapBlueBox}>
//                  {/* This represents the Map container from your screenshot */}
//               </View>
//             </View>
//           </View>

//           <View style={styles.formGrid}>
//             <View style={styles.row}>
//               {renderInput("First Name", "First Name", "firstName")}
//               {renderInput("Last Name", "Last Name", "lastName")}
//             </View>

//             <View style={styles.row}>
//               <View style={[styles.inputContainer, !isSmallDevice ? { width: '49%' } : { width: '100%' }]}>
//                 <Text style={styles.fieldLabel}>Country</Text>
//                 <View style={styles.pickerBorder}>
//                   <Picker selectedValue={formData.countryId} onValueChange={(val) => setFormData({ ...formData, countryId: val })} style={styles.pickerElement}>
//                     {countries.map(c => <Picker.Item key={c.country_id} label={c.name} value={c.country_id} />)}
//                   </Picker>
//                 </View>
//               </View>
//               <View style={[styles.inputContainer, !isSmallDevice ? { width: '49%' } : { width: '100%' }]}>
//                 <Text style={styles.fieldLabel}>Province/State</Text>
//                 <View style={styles.pickerBorder}>
//                   {loadingStates ? <ActivityIndicator size="small" color={NAVY} /> : (
//                     <Picker selectedValue={formData.zoneId} onValueChange={(val) => setFormData({ ...formData, zoneId: val })} style={styles.pickerElement}>
//                       {states.map(s => <Picker.Item key={s.zone_id} label={s.name} value={s.zone_id} />)}
//                     </Picker>
//                   )}
//                 </View>
//               </View>
//             </View>

//             <View style={styles.row}>
//               {renderInput("City", "City", "city")}
//               {renderInput("Apartment/Suits/Blocks etc.", "Apartment", "apartment")}
//             </View>

//             <View style={styles.row}>
//               {renderInput("Address", "Address", "address")}
//               {renderInput("Zip Code", "Zipcode", "zip")}
//             </View>

//             <View style={styles.addressTypeWrapper}>
//               <Text style={styles.fieldLabel}>Address Type</Text>
//               <View style={styles.radioRow}>
//                 {['Home', 'Office', 'Other'].map((type) => (
//                   <TouchableOpacity key={type} style={styles.radioBtn} onPress={() => setAddressType(type)}>
//                     <View style={styles.radioOuter}>{addressType.toLowerCase() === type.toLowerCase() && <View style={styles.radioInner} />}</View>
//                     <Text style={styles.radioLabel}>{type}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>

//             <TouchableOpacity 
//               style={[styles.saveBtn, submitting && { opacity: 0.7 }]} 
//               onPress={handleSaveAddress}
//               disabled={submitting}
//             >
//               {submitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>SAVE ADDRESS</Text>}
//             </TouchableOpacity>
//           </View>
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#FFF' },
//   scrollContainer: { paddingVertical: 40 },
//   mainWrapper: { width: 1285, maxWidth: '95%', alignSelf: 'center' },
//   centeredMapSection: { width: '100%', alignItems: 'center', marginBottom: 40 },
//   mapInnerWrapper: { width: 748, maxWidth: '100%' },
//   titleBox: { height: 33, width: '100%', marginBottom: 40, justifyContent: 'center' },
//   mainTitle: { fontSize: 25, fontWeight: '700', color: '#000' },
//   selectLocationLabelBox: { height: 21, width: '100%', marginBottom: 10, justifyContent: 'center' },
//   selectLocationText: { fontSize: 16, fontWeight: '500', color: '#000' },
//   locationInput: { height: 44, width: 748, maxWidth: '100%', borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 4, paddingHorizontal: 15, fontSize: 16, marginBottom: 20 },
//   mapBlueBox: { height: 550, width: 748, maxWidth: '100%', backgroundColor: '#8ED1E6', borderWidth: 1, borderColor: BORDER_GREY },
//   formGrid: { width: '100%' },
//   row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' },
//   inputContainer: { marginBottom: 20 },
//   fieldLabel: { fontSize: 16, fontWeight: '500', marginBottom: 8, color: '#000' },
//   fieldInput: { height: 47, borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 5, paddingHorizontal: 15, fontSize: 15, backgroundColor: '#FFF' },
//   pickerBorder: { height: 47, borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 5, justifyContent: 'center' },
//   pickerElement: { width: '100%', height: 47 },
//   addressTypeWrapper: { marginTop: 10, marginBottom: 40 },
//   radioRow: { flexDirection: 'row', alignItems: 'center' },
//   radioBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 35 },
//   radioOuter: { height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: NAVY, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
//   radioInner: { height: 10, width: 10, borderRadius: 5, backgroundColor: NAVY },
//   radioLabel: { fontSize: 16, color: '#000' },
//   saveBtn: { backgroundColor: NAVY, width: 240, height: 55, borderRadius: 8, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
//   saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  
//   // Custom Popup Styles
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'center',
//     alignItems: 'center'
//   },
//   modalContent: {
//     width: 320,
//     backgroundColor: '#FFF',
//     borderRadius: 8,
//     padding: 30,
//     alignItems: 'center',
//     elevation: 10,
//   },
//   modalText: {
//     fontSize: 18,
//     fontWeight: '600',
//     color: '#000',
//     marginBottom: 25,
//     textAlign: 'center'
//   },
//   modalButton: {
//     backgroundColor: NAVY,
//     paddingVertical: 12,
//     paddingHorizontal: 35,
//     borderRadius: 5,
//   },
//   modalButtonText: {
//     color: '#FFF',
//     fontWeight: '700',
//     fontSize: 14
//   }
// });


import React, { useState, useEffect, useRef } from 'react'; // Added useRef
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
  Modal
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import SootheHeader from '../components/SootheHeader';
import { useAuth } from '../../context/AuthContext';
import { useRouter, useLocalSearchParams } from 'expo-router';

const NAVY = "#001F54";
const BORDER_GREY = "#9a9a9a";
const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/';

export default function AddAddressScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams(); 
  const isSmallDevice = windowWidth < 768;

  const [addressType, setAddressType] = useState('home');
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  
  const [showLocationPopup, setShowLocationPopup] = useState(false);

  // Use a Ref to prevent infinite loops during initialization
  const isInitialized = useRef(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    countryId: '99',
    zoneId: '',
    city: '',
    apartment: '',
    address: '',
    zip: '',
    address2: '',
    latitude: 0, 
    longitude: 0,
    address_id: '' 
  });

  useEffect(() => {
    const initializeData = async () => {
      // If already initialized, don't run this logic again
      if (isInitialized.current) return;
      
      try {
        setLoading(true);

        if (params && params.address_id) {
          setFormData({
            firstName: params.firstname || '',
            lastName: params.lastname || '',
            countryId: params.country_id || '99',
            zoneId: params.zone_id || '',
            city: params.city || '',
            apartment: params.apartment || '',
            address: params.address_1 || '',
            zip: params.postcode || '',
            address2: params.address_2 || '',
            latitude: parseFloat(params.latitude) || 0,
            longitude: parseFloat(params.longitude) || 0,
            address_id: params.address_id
          });
          if (params.address_type) setAddressType(params.address_type.toLowerCase());
        } else if (user) {
          setFormData(prev => ({
            ...prev,
            firstName: user.firstname || '',
            lastName: user.lastname || '',
            city: user.city || '',
          }));
        }

        const res = await fetch(`${BASE_URL}shipping_address.countries`);
        const text = await res.text();
        const jsonStart = text.indexOf('{');
        if (jsonStart !== -1) {
          const json = JSON.parse(text.substring(jsonStart));
          if (json.success === 1) setCountries(json.data || []);
        }
        
        isInitialized.current = true; // Mark as done
      } catch (err) {
        console.error("Init Error:", err);
      } finally {
        setLoading(false);
      }
    };
    initializeData();
  }, [user]); // Removed params from dependency to stop the loop

  useEffect(() => {
    const fetchStates = async () => {
      if (!formData.countryId) return;
      setLoadingStates(true);
      try {
        const res = await fetch(`${BASE_URL}shipping_address.states&countryId=${formData.countryId}&lang=en&currency=INR`);
        const text = await res.text();
        const jsonStart = text.indexOf('{');
        if (jsonStart !== -1) {
          const json = JSON.parse(text.substring(jsonStart));
          if (json.success === 1) {
            setStates(json.data || []);
            
            // Only auto-select if we aren't editing an existing address or if zoneId is empty
            if (!formData.address_id && formData.countryId === '99' && !formData.zoneId) {
              const gujarat = json.data.find(s => s.name.toLowerCase().includes('gujarat'));
              setFormData(prev => ({ ...prev, zoneId: gujarat ? gujarat.zone_id : json.data[0]?.zone_id }));
            }
          }
        }
      } catch (err) {
        console.error("States Error:", err);
      } finally {
        setLoadingStates(false);
      }
    };
    fetchStates();
  }, [formData.countryId]); // This only runs when countryId changes

  const handleSaveAddress = async () => {
    if (
      !formData.firstName.trim() || 
      !formData.lastName.trim() || 
      !formData.address.trim() || 
      !formData.zip.trim() || 
      !formData.city.trim() ||
      !formData.zoneId
    ) {
      Alert.alert("Missing Fields", "Please fill in all the required fields marked on the form.");
      return;
    }

    if (formData.latitude === 0 || formData.longitude === 0) {
      setShowLocationPopup(true);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        zone_id: String(formData.zoneId),
        country_id: String(formData.countryId),
        address_1: formData.address,
        address_2: formData.address2 || "", 
        company: "",
        postcode: formData.zip,
        city: formData.city,
        firstname: formData.firstName,
        lastname: formData.lastName,
        customer_id: String(user?.customer_id),
        address_type: addressType.toLowerCase(),
        address_id: formData.address_id || "", 
        block: "",
        apartment: formData.apartment,
        gst_no: "",
        latitude: formData.latitude,
        longitude: formData.longitude,
        location: ""
      };

      const response = await fetch(`${BASE_URL}shipping_address.update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const text = await response.text();
      const jsonStart = text.indexOf('{');
      if (jsonStart === -1) throw new Error("Invalid Server Response");
      
      const result = JSON.parse(text.substring(jsonStart));

      if (result.success === 1) {
        Alert.alert("Success", formData.address_id ? "Address updated successfully" : "Address added successfully");
        router.push('/menu/address');
      } else {
        Alert.alert("Error", result.error?.[0] || "Failed to save address");
      }
    } catch (error) {
      console.error("Save Address Error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderInput = (label, placeholder, key, isHalf = true) => (
    <View style={[styles.inputContainer, !isSmallDevice && isHalf ? { width: '49%' } : { width: '100%' }]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        value={formData[key]}
        onChangeText={(txt) => setFormData({ ...formData, [key]: txt })}
      />
    </View>
  );

  if (loading) return <ActivityIndicator size="large" color={NAVY} style={{ marginTop: 50 }} />;

  return (
    <SafeAreaView style={styles.container}>
      <Modal visible={showLocationPopup} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>Please select location.</Text>
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => setShowLocationPopup(false)}
            >
              <Text style={styles.modalButtonText}>OK, GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <SootheHeader />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.mainWrapper}>
          <View style={styles.titleBox}>
            <Text style={styles.mainTitle}>
              {formData.address_id ? "Edit Address Details" : "Fill Address Details"}
            </Text>
          </View>

          <View style={styles.centeredMapSection}>
            <View style={styles.mapInnerWrapper}>
              <View style={styles.selectLocationLabelBox}><Text style={styles.selectLocationText}>Select Location</Text></View>
              <TextInput style={styles.locationInput} placeholder="Enter a location" placeholderTextColor="#9CA3AF" />
              <View style={styles.mapBlueBox} />
            </View>
          </View>

          <View style={styles.formGrid}>
            <View style={styles.row}>
              {renderInput("First Name", "First Name", "firstName")}
              {renderInput("Last Name", "Last Name", "lastName")}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, !isSmallDevice ? { width: '49%' } : { width: '100%' }]}>
                <Text style={styles.fieldLabel}>Country</Text>
                <View style={styles.pickerBorder}>
                  <Picker 
                    selectedValue={formData.countryId} 
                    onValueChange={(val) => setFormData({ ...formData, countryId: val })} 
                    style={styles.pickerElement}
                  >
                    {countries.map(c => <Picker.Item key={c.country_id} label={c.name} value={c.country_id} />)}
                  </Picker>
                </View>
              </View>
              <View style={[styles.inputContainer, !isSmallDevice ? { width: '49%' } : { width: '100%' }]}>
                <Text style={styles.fieldLabel}>Province/State</Text>
                <View style={styles.pickerBorder}>
                  {loadingStates ? <ActivityIndicator size="small" color={NAVY} /> : (
                    <Picker 
                      selectedValue={formData.zoneId} 
                      onValueChange={(val) => setFormData({ ...formData, zoneId: val })} 
                      style={styles.pickerElement}
                    >
                      {states.map(s => <Picker.Item key={s.zone_id} label={s.name} value={s.zone_id} />)}
                    </Picker>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.row}>
              {renderInput("City", "City", "city")}
              {renderInput("Apartment/Suits/Blocks etc.", "Apartment", "apartment")}
            </View>

            <View style={styles.row}>
              {renderInput("Address", "Address", "address")}
              {renderInput("Zip Code", "Zipcode", "zip")}
            </View>

            <View style={styles.addressTypeWrapper}>
              <Text style={styles.fieldLabel}>Address Type</Text>
              <View style={styles.radioRow}>
                {['Home', 'Office', 'Other'].map((type) => (
                  <TouchableOpacity key={type} style={styles.radioBtn} onPress={() => setAddressType(type.toLowerCase())}>
                    <View style={styles.radioOuter}>
                      {addressType.toLowerCase() === type.toLowerCase() && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.radioLabel}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.saveBtn, submitting && { opacity: 0.7 }]} 
              onPress={handleSaveAddress}
              disabled={submitting}
            >
              {submitting ? <ActivityIndicator color="#FFF" /> : (
                <Text style={styles.saveBtnText}>
                  {formData.address_id ? "UPDATE ADDRESS" : "SAVE ADDRESS"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContainer: { paddingVertical: 40 },
  mainWrapper: { width: 1285, maxWidth: '95%', alignSelf: 'center' },
  centeredMapSection: { width: '100%', alignItems: 'center', marginBottom: 40 },
  mapInnerWrapper: { width: 748, maxWidth: '100%' },
  titleBox: { height: 33, width: '100%', marginBottom: 40, justifyContent: 'center' },
  mainTitle: { fontSize: 25, fontWeight: '700', color: '#000' },
  selectLocationLabelBox: { height: 21, width: '100%', marginBottom: 10, justifyContent: 'center' },
  selectLocationText: { fontSize: 16, fontWeight: '500', color: '#000' },
  locationInput: { height: 44, width: 748, maxWidth: '100%', borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 4, paddingHorizontal: 15, fontSize: 16, marginBottom: 20 },
  mapBlueBox: { height: 550, width: 748, maxWidth: '100%', backgroundColor: '#8ED1E6', borderWidth: 1, borderColor: BORDER_GREY },
  formGrid: { width: '100%' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap' },
  inputContainer: { marginBottom: 20 },
  fieldLabel: { fontSize: 16, fontWeight: '500', marginBottom: 8, color: '#000' },
  fieldInput: { height: 47, borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 5, paddingHorizontal: 15, fontSize: 15, backgroundColor: '#FFF' },
  pickerBorder: { height: 47, borderWidth: 1, borderColor: BORDER_GREY, borderRadius: 5, justifyContent: 'center' },
  pickerElement: { width: '100%', height: 47 },
  addressTypeWrapper: { marginTop: 10, marginBottom: 40 },
  radioRow: { flexDirection: 'row', alignItems: 'center' },
  radioBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 35 },
  radioOuter: { height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: NAVY, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  radioInner: { height: 10, width: 10, borderRadius: 5, backgroundColor: NAVY },
  radioLabel: { fontSize: 16, color: '#000' },
  saveBtn: { backgroundColor: NAVY, width: 240, height: 55, borderRadius: 8, justifyContent: 'center', alignItems: 'center', alignSelf: 'center' },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: 320, backgroundColor: '#FFF', borderRadius: 8, padding: 30, alignItems: 'center', elevation: 10 },
  modalText: { fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 25, textAlign: 'center' },
  modalButton: { backgroundColor: NAVY, paddingVertical: 12, paddingHorizontal: 35, borderRadius: 5 },
  modalButtonText: { color: '#FFF', fontWeight: '700', fontSize: 14 }
});