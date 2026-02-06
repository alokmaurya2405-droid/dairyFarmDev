import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Modal,
  useWindowDimensions
} from 'react-native';
import SootheHeader from '../components/SootheHeader';

const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore';
const NAVY = "#02225D";

export default function AddWalletBalance({ navigation }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const { width } = useWindowDimensions();
  
  // Define responsive breakpoints
  const isVerySmall = width <= 360;  // iPhone SE, small Android phones
  const isSmall = width <= 480;      // Small phones
  const isMedium = width <= 768;     // Tablets in portrait
  const isLarge = width > 768;       // Tablets in landscape, desktops
  
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const customerId = "216";

  useEffect(() => {
    fetchCartData();
  }, []);

  const parseSafeJson = async (response) => {
    const text = await response.text();
    try {
      const jsonStart = text.indexOf('{');
      if (jsonStart === -1) return { success: false };
      const cleanJson = text.substring(jsonStart);
      return JSON.parse(cleanJson);
    } catch (e) {
      return { success: false };
    }
  };

  const fetchCartData = async () => {
    try {
      const response = await fetch(`${BASE_URL}/cart.list`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: customerId }),
      });
      const result = await parseSafeJson(response);
      if (result.success && result.data) {
        const items = result.data.cart || result.data;
        setCartItems(Array.isArray(items) ? items : []);
      }
    } catch (e) {
      console.error("Cart Fetch Error:", e);
    }
  };

  const handleAddBalance = async () => {
    if (!amount || amount.trim() === "") {
      setModalMessage("Please enter wallet amount");
      setShowErrorModal(true);
      return;
    }

    const hasWallet = cartItems.some(item => 
      item.name?.toLowerCase().includes('wallet')
    );

    if (hasWallet) {
        setModalMessage("This product is already in your cart. You cannot add wallet.");
        setShowErrorModal(true);
        return;
    }

    if (cartItems.length > 0) {
      setModalMessage("The wallet is already in your cart. You cannot add this product in cart");
      setShowErrorModal(true);
      return;
    }

    setLoading(true);
    try {
      const today = new Date();
      const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;

      const response = await fetch(`${BASE_URL}/wallet.addBalance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customerId,
          amount: amount,
          options: { id: "wallet_topup" }, 
          subscription_metadata: {
            subscription_interval: "1",
            delivery_time: "12:30",
            date_added: formattedDate
          }
        }),
      });

      const result = await parseSafeJson(response);

      if (result.success) {
        Alert.alert("Success", `₹${amount} added successfully!`);
        navigation.goBack();
      } else {
        throw new Error(result.message || "Failed to process request");
      }
    } catch (error) {
      setModalMessage(error.message);
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[
      styles.container,
      isVerySmall && styles.containerVerySmall,
      isSmall && styles.containerSmall,
    ]}>
      <SootheHeader isHome={false} />

      <Modal transparent={true} visible={loading} animationType="fade">
        <View style={styles.loaderOverlay}>
          <View style={[
            styles.loaderCard,
            isVerySmall && styles.loaderCardVerySmall,
            isSmall && styles.loaderCardSmall,
          ]}>
            <ActivityIndicator size={isVerySmall ? "large" : "large"} color={NAVY} />
            <Text style={[
              styles.loaderText,
              isVerySmall && styles.loaderTextVerySmall,
              isSmall && styles.loaderTextSmall,
            ]}>Processing...</Text>
          </View>
        </View>
      </Modal>

      <Modal visible={showErrorModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[
            styles.imageMatchedCard,
            isVerySmall && styles.imageMatchedCardVerySmall,
            isSmall && styles.imageMatchedCardSmall,
            isMedium && styles.imageMatchedCardMedium,
          ]}>
            <Text style={[
              styles.imageMatchedText,
              isVerySmall && styles.imageMatchedTextVerySmall,
              isSmall && styles.imageMatchedTextSmall,
              isMedium && styles.imageMatchedTextMedium,
            ]}>{modalMessage}</Text>
            <TouchableOpacity 
              style={[
                styles.imageMatchedBtn,
                isVerySmall && styles.imageMatchedBtnVerySmall,
                isSmall && styles.imageMatchedBtnSmall,
              ]} 
              onPress={() => setShowErrorModal(false)}
            >
              <Text style={[
                styles.imageMatchedBtnText,
                isVerySmall && styles.imageMatchedBtnTextVerySmall,
                isSmall && styles.imageMatchedBtnTextSmall,
              ]}>OK, GOT IT</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Responsive Header */}
      <View style={[
        styles.headerContainer,
        isVerySmall && styles.headerContainerVerySmall,
        isSmall && styles.headerContainerSmall,
        isMedium && styles.headerContainerMedium,
        isLarge && styles.headerContainerLarge,
      ]}>
        <Text style={[
          styles.headerTitle,
          isVerySmall && styles.headerTitleVerySmall,
          isSmall && styles.headerTitleSmall,
          isMedium && styles.headerTitleMedium,
        ]}>
          Add Wallet Balance
        </Text>
      </View>

      <View style={[
        styles.content,
        isVerySmall && styles.contentVerySmall,
        isSmall && styles.contentSmall,
        isMedium && styles.contentMedium,
      ]}>
        <TextInput
          style={[
            styles.input,
            isVerySmall && styles.inputVerySmall,
            isSmall && styles.inputSmall,
            isMedium && styles.inputMedium,
            isLarge && styles.inputLarge,
          ]}
          placeholder="Add Amount"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        {/* Responsive Button */}
        <TouchableOpacity 
          style={[
            styles.navyBtn,
            isVerySmall && styles.navyBtnVerySmall,
            isSmall && styles.navyBtnSmall,
            isMedium && styles.navyBtnMedium,
            isLarge && styles.navyBtnLarge,
          ]} 
          onPress={handleAddBalance}
          disabled={loading}
        >
          <Text style={[
            styles.navyBtnText,
            isVerySmall && styles.navyBtnTextVerySmall,
            isSmall && styles.navyBtnTextSmall,
            isMedium && styles.navyBtnTextMedium,
            isLarge && styles.navyBtnTextLarge,
          ]}>
            ADD BALANCE
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={[
        styles.footerSpacer,
        isVerySmall && styles.footerSpacerVerySmall,
        isSmall && styles.footerSpacerSmall,
      ]} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  containerVerySmall: {},
  containerSmall: {},
  
  loaderOverlay: {
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center', 
    alignItems: 'center',
  },
  loaderCard: {
    backgroundColor: '#fff', 
    padding: 30, 
    borderRadius: 10,
    alignItems: 'center', 
    elevation: 5,
  },
  loaderCardVerySmall: {
    padding: 20,
  },
  loaderCardSmall: {
    padding: 25,
  },
  
  loaderText: { 
    marginTop: 10, 
    color: NAVY, 
    fontWeight: '600' 
  },
  loaderTextVerySmall: {
    fontSize: 14,
  },
  loaderTextSmall: {
    fontSize: 15,
  },
  
  // Responsive Header Container
  headerContainer: { 
    paddingLeft: 240,
    paddingTop: 120, 
    paddingBottom: 20 
  },
  headerContainerVerySmall: {
    paddingLeft: 20,
    paddingTop: 80,
    paddingBottom: 15,
    alignItems: 'flex-start',
  },
  headerContainerSmall: {
    paddingLeft: 30,
    paddingTop: 90,
    paddingBottom: 18,
  },
  headerContainerMedium: {
    paddingLeft: 60,
    paddingTop: 100,
    paddingBottom: 20,
  },
  headerContainerLarge: {
    paddingLeft: 120,
    paddingTop: 110,
  },
  
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: '#000' 
  },
  headerTitleVerySmall: {
    fontSize: 22,
  },
  headerTitleSmall: {
    fontSize: 24,
  },
  headerTitleMedium: {
    fontSize: 26,
  },
  
  // Responsive Content
  content: { 
    flex: 1, 
    alignItems: 'center', 
    paddingHorizontal: 40, 
    paddingTop: 40 
  },
  contentVerySmall: {
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  contentSmall: {
    paddingHorizontal: 30,
    paddingTop: 35,
  },
  contentMedium: {
    paddingHorizontal: 35,
    paddingTop: 38,
  },
  
  // Responsive Input
  input: {
    width: '100%', 
    maxWidth: 600, 
    height: 55, 
    borderWidth: 1,
    borderColor: '#ccc', 
    borderRadius: 4, 
    paddingHorizontal: 15,
    fontSize: 16, 
    marginBottom: 50, 
    color: '#000',
  },
  inputVerySmall: {
    height: 48,
    fontSize: 15,
    marginBottom: 35,
    maxWidth: '100%',
  },
  inputSmall: {
    height: 50,
    fontSize: 15.5,
    marginBottom: 40,
    maxWidth: '100%',
  },
  inputMedium: {
    height: 52,
    marginBottom: 45,
  },
  inputLarge: {
    marginBottom: 48,
  },
  
  // Responsive Button
  navyBtn: { 
    backgroundColor: NAVY, 
    width: 144.766,
    height: 36,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center'
  },
  navyBtnVerySmall: {
    width: 130,
    height: 34,
  },
  navyBtnSmall: {
    width: 138,
    height: 35,
  },
  navyBtnMedium: {
    width: 142,
    height: 35.5,
  },
  navyBtnLarge: {
    width: 144.766,
    height: 36,
  },
  
  navyBtnText: { 
    color: '#fff', 
    fontSize: 14, 
    fontWeight: 'bold', 
    letterSpacing: 1 
  },
  navyBtnTextVerySmall: {
    fontSize: 12,
    letterSpacing: 0.8,
  },
  navyBtnTextSmall: {
    fontSize: 13,
    letterSpacing: 0.9,
  },
  navyBtnTextMedium: {
    fontSize: 13.5,
  },
  navyBtnTextLarge: {
    fontSize: 14,
  },
  
  // Responsive Footer Spacer
  footerSpacer: { 
    height: 100 
  },
  footerSpacerVerySmall: {
    height: 60,
  },
  footerSpacerSmall: {
    height: 80,
  },

  // Responsive Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageMatchedCard: {
    backgroundColor: '#fff',
    width: '92%',
    maxWidth: 740, 
    paddingVertical: 45,
    paddingHorizontal: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
  imageMatchedCardVerySmall: {
    width: '95%',
    maxWidth: 320,
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  imageMatchedCardSmall: {
    width: '94%',
    maxWidth: 400,
    paddingVertical: 35,
    paddingHorizontal: 25,
  },
  imageMatchedCardMedium: {
    maxWidth: 550,
    paddingVertical: 40,
  },
  
  imageMatchedText: {
    fontSize: 22,
    fontWeight: '500',
    color: '#000',
    textAlign: 'center',
    marginBottom: 35,
    lineHeight: 30,
  },
  imageMatchedTextVerySmall: {
    fontSize: 18,
    marginBottom: 25,
    lineHeight: 24,
  },
  imageMatchedTextSmall: {
    fontSize: 20,
    marginBottom: 30,
    lineHeight: 26,
  },
  imageMatchedTextMedium: {
    fontSize: 21,
    marginBottom: 32,
  },
  
  imageMatchedBtn: {
    backgroundColor: NAVY,
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 8,
  },
  imageMatchedBtnVerySmall: {
    paddingHorizontal: 30,
    paddingVertical: 12,
  },
  imageMatchedBtnSmall: {
    paddingHorizontal: 35,
    paddingVertical: 13,
  },
  
  imageMatchedBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  imageMatchedBtnTextVerySmall: {
    fontSize: 14,
  },
  imageMatchedBtnTextSmall: {
    fontSize: 15,
  },
});