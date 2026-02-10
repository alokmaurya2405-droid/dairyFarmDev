import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Modal
} from "react-native";

import { useAuth } from "../../context/AuthContext";
import LogoLoader from "../components/LogoLoader";
import SootheHeader from '../components/SootheHeader';
import MenuOverlay from '../menu/MenuOverlay';
import { emptyCartApi, fetchCartList, removeFromCartApi } from "../services/api";

const NAVY = "#001F54";

export default function CartPage() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isMobile = width < 768;
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const { user, isLoading: authLoading } = useAuth();
  const [address, setAddress] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [deliveryInstruction, setDeliveryInstruction] = useState("");

  /* ================= AUTH REDIRECT ================= */
  useEffect(() => {
    if (!authLoading && (!user || user.customer_id === "undefined")) {
      router.replace('/signin'); 
    }
  }, [user, authLoading]);

  /* ================= DATA LOADING ================= */
  const loadCart = async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;

    try {
      setLoading(true);
      const result = await fetchCartList(user.customer_id); 
      const items = result?.data?.cart || result?.cart || [];
      setCartItems(items);
    } catch (err) {
      console.error("Load Cart Error:", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (user) loadCart(); 
  }, [user]);



/* ================= Address ================= */


  const fetchDefaultAddress = async () => {
    if (!user?.customer_id || user.customer_id === "undefined") return;

    try {
      const url = `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/shipping_address&customer_id=${user.customer_id}`;
      const response = await fetch(url);
      const text = await response.text();
      
      // Clean PHP warnings if they exist
      const jsonStart = text.indexOf('{');
      const jsonEnd = text.lastIndexOf('}') + 1;
      const jsonString = text.substring(jsonStart, jsonEnd);
      const result = JSON.parse(jsonString);

      if (result.success === 1 && result.data.length > 0) {
        // Set the first address from the array
        setAddress(result.data[0]);
      }
    } catch (error) {
      console.error("Address Fetch Error:", error);
    }
  };

  useEffect(() => {
    if (user) fetchDefaultAddress();
  }, [user]);

  /* ================= ACTIONS ================= */

  const handleEmptyCart = async () => {
    const currentId = user?.customer_id;
    if (!currentId) return;

    try {
      setLoading(true);
      console.log("🚀 POST trigger emptyCartApi for:", currentId);
      
      const result = await emptyCartApi(String(currentId));
      
      if (String(result?.success) === "1") {
        setCartItems([]); 
        Alert.alert("Success", "Cart cleared.");
      }
    } catch (err) {
      console.error("🔴 Error emptying cart:", err);
    } finally {
      await loadCart();
      setLoading(false);
    }
  };

  /* ================= Address selection ================= */

  const handleAddressSelection = () => {
  if (!selectedAddressId) {
    Alert.alert("Error", "Please select an address");
    return;
  }
  
  // Find the selected address from the array
  const selected = addresses.find(addr => addr.address_id === selectedAddressId);
  
  if (selected) {
    setAddress(selected); // Update the displayed address
    setShowAddressModal(false); // Close modal
  }
};


const openAddressSelection = async () => {
  try {
    setLoading(true);
    
    // Fetch all addresses for this customer
    const url = `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/shipping_address&customer_id=${user.customer_id}`;
    const response = await fetch(url);
    const text = await response.text();
    
    // Clean PHP warnings if they exist
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}') + 1;
    const jsonString = text.substring(jsonStart, jsonEnd);
    const result = JSON.parse(jsonString);

    if (result.success === 1 && result.data.length > 0) {
      setAddresses(result.data); // Set the addresses array
      setShowAddressModal(true); // Open the modal
    } else {
      // No addresses found, go directly to add address screen
      router.push('/menu/address');
    }
  } catch (error) {
    console.error("Error opening address selection:", error);
    setAddresses([]);
    // On error, still show modal with empty state
    setShowAddressModal(true);
  } finally {
    setLoading(false);
  }
};



  const emptyCart = async (customerId) => {
    console.log(customerId);
    
    try {
      setLoading(true);
      const result = await emptyCartApi(String(customerId));
      
      console.log("Full API Response:", result);
      
      if (String(result?.success) === "1") {
         setCartItems([]);
         console.log("Local state cleared successfully.");
      }
    } catch (err) {
      console.error("API Call Failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const getItemDetails = (item) => {
    const unitPrice = parseFloat(item.price) || 0;
    const quantity = parseInt(item.quantity) || 0;
    return { unitPrice, quantity, itemTotalPrice: quantity * unitPrice };
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => {
      const { itemTotalPrice } = getItemDetails(item);
      return sum + itemTotalPrice;
    }, 0);
  };

  const renderDeliveryPattern = (item, unitPrice) => {
    const isMilk = item.name?.toLowerCase().includes("milk");
    
    if (!isMilk) {
      const totalQty = parseInt(item.quantity) || 0;
      return `${unitPrice.toFixed(2)} x ${totalQty}`;
    }

    const type = (item.subscription?.subscription_type || item.subscription_type || "").toLowerCase();
    const subValue = item.subscription?.subscription_value || item.subscription_value || "1";
    const priceStr = unitPrice.toFixed(2);
    
    if (type === "trial" || item.subscription_plan_id === "4") {
      return `${priceStr} x ${subValue} | Trial`;
    }
    if (type === "alternate") {
      return `Day 1 | ${priceStr} x ${subValue}\nDay 2 | ${priceStr} x 0`;
    }
    if (type === "varying") {
      const values = String(subValue).split(',');
      return `Day 1 | ${priceStr} x ${values[0] || 0}\nDay 2 | ${priceStr} x ${values[1] || 0}`;
    }
    
    return `${priceStr} x ${subValue} | ${type.charAt(0).toUpperCase() + type.slice(1)}`;
  };

  /* ================= CONDITIONAL RENDERING ================= */

  if (authLoading || (loading && cartItems.length === 0)) {
    return (
      <View style={styles.root}>
        <View style={[styles.pageWrapper, styles.pageWrapperBlurred]}>
          <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />
        </View>
        <LogoLoader visible={true} message="Loading..." />
      </View>
    );
  }
         
  if (cartItems.length === 0 && !loading) {
    return (
      <View style={styles.root}>
        <View style={[styles.pageWrapper, loading && styles.pageWrapperBlurred]}>
          <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={[styles.emptyTitle, isMobile && styles.emptyTitleMobile]}>
              Your cart is empty!
            </Text>
            <Text style={[styles.emptySubtitle, isMobile && styles.emptySubtitleMobile]}>
              Add some fresh farm products to your cart to get started.
            </Text>
            <TouchableOpacity 
              style={[styles.shopNowBtn, isMobile && styles.shopNowBtnMobile]} 
              onPress={() => router.replace('/')}
            >
              <Text style={styles.shopNowText}>START SHOPPING</Text>
            </TouchableOpacity>
          </View>
        </View>
        <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={[styles.pageWrapper, loading && styles.pageWrapperBlurred]}>
        
        <ScrollView 
          style={styles.container} 
          contentContainerStyle={[
            styles.contentContainer,
            isDesktop && styles.contentContainerDesktop,
            isTablet && styles.contentContainerTablet,
            isMobile && styles.contentContainerMobile
          ]}
          showsVerticalScrollIndicator={!isDesktop}
        >
        {/* Header moved inside ScrollView to make it scrollable */}
        <SootheHeader title="" onMenuPress={() => setIsMenuOpen(true)} />

        <View style={[
          styles.mainWrapper, 
          isDesktop && styles.desktopWrapper,
          isTablet && styles.tabletWrapper,
          isMobile && styles.mobileWrapper
        ]}>
          
          <View style={[
            styles.leftCol, 
            isDesktop && styles.leftColDesktop,
            isTablet && styles.leftColTablet,
            isMobile && styles.leftColMobile
          ]}>
            <View style={[
              styles.cartHeaderRow,
              isMobile && styles.cartHeaderRowMobile
            ]}>
              <Text style={[
                styles.cartTitle,
                isTablet && styles.cartTitleTablet,
                isMobile && styles.cartTitleMobile
              ]}>
                Cart({cartItems.length} items)
              </Text>
              <TouchableOpacity onPress={handleEmptyCart}>
                <Text style={[
                  styles.emptyCartText,
                  isMobile && styles.emptyCartTextMobile
                ]}>
                  EMPTY CART
                </Text>
              </TouchableOpacity>
            </View>

            {cartItems.map((item) => {
              const { unitPrice, quantity, itemTotalPrice } = getItemDetails(item);
              return (
                <View key={item.cart_id} style={[
                  styles.cartCard,
                  isDesktop && styles.cartCardDesktop,
                  isTablet && styles.cartCardTablet,
                  isMobile && styles.cartCardMobile
                ]}>
                  <View style={[
                    styles.cardMainContent,
                    isMobile && styles.cardMainContentMobile
                  ]}>
                    <View style={[
                      styles.imageContainer,
                      isMobile && styles.imageContainerMobile
                    ]}>
                      <Image 
                        source={{ uri: item.image }} 
                        style={[
                          styles.productImg,
                          isMobile && styles.productImgMobile
                        ]} 
                        resizeMode="contain" 
                      />
                    </View>
                    <View style={[
                      styles.cardDetails,
                      isMobile && styles.cardDetailsMobile
                    ]}>
                      <Text style={[
                        styles.itemNameText,
                        isTablet && styles.itemNameTextTablet,
                        isMobile && styles.itemNameTextMobile
                      ]}>
                        {item.name} <Text style={[
                          styles.itemVolumeText,
                          isMobile && styles.itemVolumeTextMobile
                        ]}>
                          ({item.option?.[0]?.value || ""})
                        </Text>
                      </Text>
                      
                      <Text style={[styles.metaText, isMobile && styles.metaTextMobile]}>
                        {renderDeliveryPattern(item, unitPrice)}
                      </Text>

                      <View style={[
                        styles.totalsRow,
                        isMobile && styles.totalsRowMobile
                      ]}>
                        <Text style={[
                          styles.totalPriceLabel,
                          isMobile && styles.totalPriceLabelMobile
                        ]}>
                          Total: {itemTotalPrice.toFixed(2)}
                        </Text>
                        <Text style={[
                          styles.totalQtyLabel,
                          isMobile && styles.totalQtyLabelMobile
                        ]}>
                          Total Qty: {quantity}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={[
                    styles.cardFooter,
                    isMobile && styles.cardFooterMobile
                  ]}>
                    <TouchableOpacity
                      style={styles.footerBtn}
                      onPress={() => {
                        const currentOption = {};
                        if (item.option && Array.isArray(item.option)) {
                          item.option.forEach(opt => {
                            currentOption[String(opt.product_option_id)] =
                              String(opt.product_option_value_id);
                          });
                        }

                        router.push({
                          pathname: "/screens/ModifyItemPage",
                          params: {
                            cart_id: String(item.cart_id),
                            product_id: String(item.product_id),
                            name: item.name,
                            image: item.image,
                            price: item.price,
                            volume: item.option?.[0]?.value || "",
                            subscription_type: item.subscription_type,
                            subscription_value: item.subscription_value,
                            subscription_duration: item.subscription_duration,
                            start_date: item.start_date,
                            current_option: JSON.stringify(currentOption),
                          },
                        });
                      }}
                    >
                      <Text style={[
                        styles.footerBtnText,
                        isMobile && styles.footerBtnTextMobile
                      ]}>
                        Modify
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.footerDividerV} />

                    <TouchableOpacity 
                      style={styles.footerBtn} 
                      onPress={() => removeFromCartApi(item.cart_id, user.customer_id).then(loadCart)}
                    >
                      <Text style={[
                        styles.footerBtnText,
                        isMobile && styles.footerBtnTextMobile
                      ]}>
                        Delete
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={[
            styles.rightCol, 
            isDesktop && styles.rightColDesktop,
            isTablet && styles.rightColTablet,
            isMobile && styles.rightColMobile
          ]}>
            <TouchableOpacity style={[
              styles.couponCard,
              isMobile && styles.couponCardMobile
            ]}>
              <Image
                source={require("../../assets/images/discountbadge.png")}
                style={styles.couponIcon}
                resizeMode="contain"
              />
              <Text style={[
                styles.couponText,
                isMobile && styles.couponTextMobile
              ]}>
                Apply Coupon
              </Text>
              <MaterialCommunityIcons name="chevron-right" size={22} color="#666" />
            </TouchableOpacity>

            <View style={[styles.sectionCard, isMobile && styles.sectionCardMobile]}>
  <View style={[styles.sectionHeader, isMobile && styles.sectionHeaderMobile]}>
    <MaterialCommunityIcons name="map-marker-outline" size={20} color="#000" />
    <Text style={[styles.sectionTitle, isMobile && styles.sectionTitleMobile]}>
      Delivery Address
    </Text>
  </View>

  {address ? (
    <Text style={[styles.addressText, isMobile && styles.addressTextMobile]}>
      {(address.address_type || "home").toLowerCase()}{'\n'}
      {address.firstname} {address.lastname}{'\n'}
      {address.apartment ? `${address.apartment},\n` : ''}
      {address.address_1}, {address.postcode}{'\n'}
      {address.city}, {address.zone}, {address.country}
    </Text>
  ) : (
    <Text style={[styles.addressText, isMobile && styles.addressTextMobile]}>
      No address found. Please add one.
    </Text>
  )}

<TouchableOpacity 
    style={[styles.selectAddressBtn, isMobile && styles.selectAddressBtnMobile]}
    onPress={openAddressSelection}
    activeOpacity={0.7}
  >
    <MaterialCommunityIcons name="plus-circle-outline" size={16} color={NAVY} />
    <Text style={[styles.selectAddressText, isMobile && styles.selectAddressTextMobile]}>
      SELECT ADDRESS
    </Text> 
  </TouchableOpacity>
</View>

            <View style={styles.horizontalLine} />
            <View style={[
              styles.sectionCard,
              isMobile && styles.sectionCardMobile
            ]}>
              <Text style={[
                styles.sectionTitlePlain,
                isMobile && styles.sectionTitlePlainMobile
              ]}>
                Delivery Instruction
              </Text>
              <TextInput
                style={[
                  styles.instructionInput,
                  isMobile && styles.instructionInputMobile
                ]}
                placeholder="Delivery Instruction"
                placeholderTextColor="#ccc"
                value={deliveryInstruction}
                onChangeText={setDeliveryInstruction}
                multiline
              />
            </View>

            <View style={[
              styles.sectionCard,
              isMobile && styles.sectionCardMobile
            ]}>
              <Text style={[
                styles.sectionTitlePlain,
                isMobile && styles.sectionTitlePlainMobile
              ]}>
                Order Summary
              </Text>
              <View style={[
                styles.summaryRow,
                isMobile && styles.summaryRowMobile
              ]}>
                <Text style={[
                  styles.summaryLabel,
                  isMobile && styles.summaryLabelMobile
                ]}>
                  Subtotal
                </Text>
                <Text style={[
                  styles.summaryValue,
                  isMobile && styles.summaryValueMobile
                ]}>
                  {calculateSubtotal().toFixed(2)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={[
                styles.summaryRow,
                isMobile && styles.summaryRowMobile
              ]}>
                <Text style={[
                  styles.summaryLabelBold,
                  isMobile && styles.summaryLabelBoldMobile
                ]}>
                  Total
                </Text>
                <Text style={[
                  styles.summaryValueBold,
                  isMobile && styles.summaryValueBoldMobile
                ]}>
                  {calculateSubtotal().toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={[
              styles.sectionCard,
              isMobile && styles.sectionCardMobile
            ]}>
              <Text style={[
                styles.sectionTitlePlain,
                isMobile && styles.sectionTitlePlainMobile
              ]}>
                Payments
              </Text>
              <View style={styles.paymentOption}>
                <View style={[
                  styles.radioOuter,
                  isMobile && styles.radioOuterMobile
                ]}>
                  <View style={[
                    styles.radioInner,
                    isMobile && styles.radioInnerMobile
                  ]} />
                </View>
                <View>
                  <Text style={[
                    styles.paymentMethod,
                    isMobile && styles.paymentMethodMobile
                  ]}>
                    Credit card/Debit
                  </Text>
                  <Text style={[
                    styles.paymentSubtext,
                    isMobile && styles.paymentSubtextMobile
                  ]}>
                    card/Net banking
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={[
              styles.placeOrderBtn,
              isMobile && styles.placeOrderBtnMobile
            ]}> 
              <Text style={[
                styles.placeOrderText,
                isMobile && styles.placeOrderTextMobile
              ]}>
                PLACE YOUR ORDER
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>


<Modal
  visible={showAddressModal}
  transparent={true}
  animationType="fade"
  onRequestClose={() => setShowAddressModal(false)}
>
  <View style={styles.modalOverlay}>
    <View style={[
      styles.modalContent, 
      width < 1284 && { width: '95%', height: 'auto', maxWidth: 1284.5 }
    ]}>
      <Text style={styles.modalTitle}>Select Shipping Address</Text>
      
      <View style={styles.addressListContainer}>
        {addresses.slice(0, 2).map((item) => (
          <TouchableOpacity 
            key={item.address_id} 
            style={styles.addressRadioRow} // Removed activeRadioRow highlight
            onPress={() => {
              setSelectedAddressId(item.address_id);
              setAddress(item);
              setShowAddressModal(false);
            }}
            activeOpacity={1} // Prevents flash on click
          >
            <MaterialCommunityIcons 
              name={selectedAddressId === item.address_id ? "radiobox-marked" : "radiobox-blank"} 
              size={22} 
              color={NAVY} 
              style={styles.radioIcon}
            />
            <View style={[
              styles.modalAddressInfo,
              width < 768 && { width: '85%', height: 'auto' } // Responsive for small screens
            ]}>
              <Text style={styles.modalAddressLabel}>
                {(item.address_type || "home").toLowerCase()}
              </Text>
              <Text style={styles.modalAddressText}>{item.firstname} {item.lastname}</Text>
              <Text style={styles.modalAddressText}>{item.address_1}</Text>
              <Text style={styles.modalAddressText}>
                {item.address_2 ? `${item.address_2}, ` : ''}{item.postcode}
              </Text>
              <Text style={styles.modalAddressText}>
                {item.city}, {item.zone}, {item.country}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.modalFooter}>
        <TouchableOpacity 
          style={styles.modalAddBtn} 
          onPress={() => {
            setShowAddressModal(false);
            router.push('/menu/address');
          }}
        >
          <Text style={styles.modalBtnText}>ADD ADDRESS</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.modalCloseBtn} 
          onPress={() => setShowAddressModal(false)}
        >
          <Text style={styles.modalBtnText}>CLOSE</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>
      </View>
      
      <LogoLoader visible={loading} message="Loading..." />
      <MenuOverlay visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </View>     
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fafafa' },
  pageWrapper: {
    flex: 1,
  },
  pageWrapperBlurred: {
    opacity: 0.3,
  },
  container: { flex: 1 },
  contentContainer: { paddingBottom: 40, paddingTop: 10 }, // Reduced paddingTop since header is now inside
  contentContainerDesktop: { paddingBottom: 60, paddingTop: 0 },
  contentContainerTablet: { paddingBottom: 50, paddingTop: 0 },
  contentContainerMobile: { paddingBottom: 30, paddingTop: 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  mainWrapper: { 
    padding: 20, 
    flexDirection: 'column',
    maxWidth: 1400,
    alignSelf: 'center',
    width: '100%'
  },
  desktopWrapper: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    gap: 80, 
    paddingHorizontal: 40,
    paddingLeft:10,
    paddingRight: 40,
    marginTop:50
  },
  tabletWrapper: {
    flexDirection: 'column',
    paddingHorizontal: 30,
    maxWidth: 900,
  },
  mobileWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  
  leftCol: { flex: 1 },
  leftColDesktop: { flex: 1, maxWidth: 650 },
  leftColTablet: { maxWidth: '100%' },
  leftColMobile: { width: '100%' },
  
  rightCol: { marginTop: 20 },
  rightColDesktop: { 
    width: 320,
    marginLeft: 40, 
    marginTop: 0,
    flexShrink: 0
  },
  rightColTablet: {
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
  rightColMobile: {
    width: '100%',
    marginTop: 24,
  },
  
  cartHeaderRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20
  },
  cartHeaderRowMobile: {
    marginBottom: 16,
  },
  couponIcon: {
    width: 24,
    height: 24,
    marginRight:2
  },

  chevronIcon: {
    width: 18,
    height: 18,
    marginLeft: 8,
    tintColor: "#666" 
  },

  cartTitle: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#000' 
  },
  cartTitleTablet: {
    fontSize: 26,
  },
  cartTitleMobile: {
    fontSize: 22,
  },
  emptyCartText: { 
    color: NAVY, 
    fontWeight: 'bold', 
    fontSize: 12,
    letterSpacing: 0.5,
    marginRight: -50, 
  },
  emptyCartTextMobile: {
    fontSize: 11,
    marginRight: 0, 
  },
   cartCard: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    marginBottom: 20, 
    borderWidth: 1,
    borderColor: '#bdbdbd',
    overflow: 'hidden',
    width: '100%'
  },
  cartCardDesktop: { 
    width: '80%',
    maxWidth: 550,
    Height:163
  },
  cartCardTablet: {
    width: '100%',
  },
  cartCardMobile: {
    borderRadius: 12,
    marginBottom: 16,
    width: '100%',
  },
  emptyAddressState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noAddressText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  activeRadioRow: {
    borderColor: '#002157', // Navy border when selected
    backgroundColor: '#f0f4fa', // Light tint when selected
  },
  
  cardMainContent: { 
    flexDirection: 'row', 
    padding: 24,
    alignItems: 'flex-start'
  },
  cardMainContentMobile: {
    padding: 16,
  },
  
  imageContainer: {
    width: 90,
    height: 90,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff'
  },
  imageContainerMobile: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  
  productImg: { 
    width: 75, 
    height: 75
  },
  productImgMobile: {
    width: 60,
    height: 60,
  },
  
  cardDetails: { 
    flex: 1, 
    marginLeft: 16
  },
  cardDetailsMobile: {
    marginLeft: 12,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: '#b5b5b5', 
    marginTop: 25,
    marginBottom: 10,
    width: '80%',
  },
  
  itemNameText: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#000', 
    marginBottom: 6 
  },
  itemNameTextTablet: {
    fontSize: 17,
  },
  itemNameTextMobile: {
    fontSize: 16,
    marginBottom: 4,
  },
  
  itemVolumeText: { 
    color: '#666', 
    fontWeight: '500', 
    fontSize: 16 
  },
  itemVolumeTextMobile: {
    fontSize: 14,
  },
  
  metaText: { 
    fontSize: 14, 
    color: '#666', 
    marginVertical: -2,
    lineHeight: 20,
  },
  metaTextMobile: {
    fontSize: 13,
    marginVertical: 4,
  },
  
  totalsRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 12 
  },
  totalsRowMobile: {
    marginTop: 8,
    flexDirection: 'column',
    gap: 4,
  },
  
  totalPriceLabel: { 
    fontWeight: 'bold', 
    color: '#000', 
    fontSize: 14 
  },
  totalPriceLabelMobile: {
    fontSize: 14,
  },
  
  totalQtyLabel: { 
    color: '#000', 
    fontWeight: '600', 
    fontSize: 14 
  },
  totalQtyLabelMobile: {
    fontSize: 14,
  },
  
  cardFooter: { 
    flexDirection: 'row', 
    borderTopWidth: 1, 
    borderTopColor: '#c7c7c7', 
    height: 52,
    marginHorizontal: 15, 
  },
  cardFooterMobile: {
    height: 44,
    marginHorizontal: 10,
  },
  
  footerBtn: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  
  footerDividerV: { 
    width: 1, 
    backgroundColor: '#D1D1D1',
    marginVertical: 12, 
  },
  footerBtnText: { 
    color: '#666', 
    fontWeight: '600', 
    fontSize: 15 
  },
  footerBtnTextMobile: {
    fontSize: 14,
  },
  
  couponCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12, 
    marginBottom: 16, 
    borderWidth: 1,
    borderColor: '#bcbcbc',
    flexDirection: 'row',
    alignItems: 'center',
    width: 240, 
    height: 46 
  },
  couponCardMobile: {
    padding: 12, 
    marginBottom: 14, 
    height: 44,
  },
  
  couponText: {
    flex: 1,
    marginLeft: 10, 
    fontSize: 15, 
    fontWeight: '600',
    color: '#000'
  },
  couponTextMobile: {
    fontSize: 14, 
    marginLeft: 8, 
  },
  
  sectionCard: { 
    backgroundColor: '#fff', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 16, 
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  sectionCardMobile: {
    padding: 14, 
    marginBottom: 14, 
    borderRadius: 10,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14 
  },
  sectionHeaderMobile: {
    marginBottom: 10, 
  },
  
  sectionTitle: { 
    fontSize: 17, 
    fontWeight: 'bold', 
    marginLeft: 8,
    color: '#000'
  },
  sectionTitleMobile: {
    fontSize: 15, 
    marginLeft: 6,
  },
  
  sectionTitlePlain: {
    fontSize: 20, 
    fontWeight: '700',
    marginBottom: 16, 
    color: '#000',
    letterSpacing: -0.5,
  },
  sectionTitlePlainMobile: {
    fontSize: 15, 
    marginBottom: 12,
  },
  
  addressText: {
    fontSize: 18, 
    color: '#9f9f9f',
    lineHeight: 20, 
    marginBottom: 12
  },
  addressTextMobile: {
    fontSize: 13,
    lineHeight: 18, 
    marginBottom: 12,
  },
  
  selectAddressBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8, 
    paddingHorizontal: 14, 
    borderWidth: 1.5,
    borderColor: NAVY,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 16, 
  },
  selectAddressBtnMobile: {
    paddingVertical: 7, 
    paddingHorizontal: 12, 
    marginTop: 12, 
  },
  
  selectAddressText: {
    color: NAVY,
    fontWeight: 'bold',
    fontSize: 11, 
    letterSpacing: 0.5
  },
  selectAddressTextMobile: {
    fontSize: 10, 
  },
  
  instructionInput: {
    borderWidth: 1,
    borderColor: '#9A9A9A',
    borderRadius: 8,
    padding: 12, 
    fontSize: 13, 
    color: '#333',
    minHeight: 26, 
    textAlignVertical: 'top',
    backgroundColor: '#fafafa',
    width: 220 
  },
  instructionInputMobile: {
    padding: 10, 
    fontSize: 12, 
    minHeight: 60, 
  },
  
  summaryRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginVertical: 6 
  },
  summaryRowMobile: {
    marginVertical: 4,
  },
  
  summaryLabel: { 
    color: '#000',
    fontSize: 16, 
    fontWeight: '400'
  },
  summaryLabelMobile: {
    fontSize: 13,
  },
  
  summaryValue: { 
    fontWeight: '400', 
    fontSize: 16, 
    color: '#000' 
  },
  summaryValueMobile: {
    fontSize: 13,
  },
  
  summaryDivider: {
    height: 1,
    backgroundColor: '#e8e8e8',
    marginVertical: 12, 
    marginHorizontal: 0, 
  },
  
  summaryLabelBold: { 
    fontSize: 18, 
    fontWeight: '800',
    color: '#000' 
  },
  summaryLabelBoldMobile: {
    fontSize: 15,
  },
  
  summaryValueBold: { 
    fontSize: 18, 
    fontWeight: '800', 
    color: '#000' 
  },
  summaryValueBoldMobile: {
    fontSize: 15,
  },
  
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4
  },
  
  radioOuter: {
    width: 18, 
    height: 18, 
    borderRadius: 9, 
    borderWidth: 2,
    borderColor: NAVY,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10, 
    marginTop: 2
  },
  radioOuterMobile: {
    width: 16, 
    height: 16, 
    borderRadius: 8, 
    marginRight: 8, 
  },
  
  radioInner: {
    width: 8, 
    height: 8, 
    borderRadius: 4, 
    backgroundColor: NAVY
  },
  radioInnerMobile: {
    width: 7, 
    height: 7, 
    borderRadius: 3.5, 
  },
  
  paymentMethod: {
    fontSize: 16, 
    fontWeight: '500',
    color: '#000',
    lineHeight: 20 
  },
  paymentMethodMobile: {
    fontSize: 13,
    lineHeight: 16,
  },
  
  paymentSubtext: {
    fontSize: 15, 
    color: '#000',
    lineHeight: 20 
  },
  paymentSubtextMobile: {
    fontSize: 12,
    lineHeight: 16,
  },
  
  placeOrderBtn: { 
    backgroundColor: NAVY, 
    padding: 14, 
    borderRadius: 10, 
    marginTop: 16, 
    alignItems: 'center',
    shadowColor: NAVY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  placeOrderBtnMobile: {
    padding: 12, 
    borderRadius: 8,
    marginTop: 14, 
  },
  
  placeOrderText: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 15, 
    letterSpacing: 0.8 
  },
  placeOrderTextMobile: {
    fontSize: 14,
    letterSpacing: 0.6,
  },
  
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 40 
  },
  emptyIcon: { 
    fontSize: 60, 
    marginBottom: 20 
  },
  emptyTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: NAVY, 
    marginBottom: 10 
  },
  emptyTitleMobile: {
    fontSize: 20,
    textAlign: 'center',
  },
  
  emptySubtitle: { 
    textAlign: 'center', 
    color: '#666', 
    marginBottom: 30,
    fontSize: 16,
  },
  emptySubtitleMobile: {
    fontSize: 14,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  
  shopNowBtn: { 
    backgroundColor: NAVY, 
    paddingVertical: 12, 
    paddingHorizontal: 30, 
    borderRadius: 25 
  },
  shopNowBtnMobile: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  
  shopNowText: { 
    color: '#fff', 
    fontWeight: 'bold',
    fontSize: 14,
  },
  
  addressListContainer: {
    maxHeight: 300,
    marginBottom: 20,
  },
  addressRadioRow: {
    flexDirection: 'row',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  activeRadioRow: {
    borderColor: NAVY,
    borderWidth: 2,
    backgroundColor: '#f0f4ff',
  },
 modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Dimmed background
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 30,
    width: '85%',
    maxWidth: 900, // Matches the wider layout in your image
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 25,
  },
  addressListContainer: {
    marginBottom: 20,
  },
  addressRadioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 18,
    borderWidth: 1,
    borderColor: '#D1D1D1',
    borderRadius: 10,
    marginBottom: 15,
    width: '100%',
    maxWidth: 450, // Matches the narrow card width inside the wide modal
  },
  activeRadioRow: {
    borderColor: NAVY,
    backgroundColor: '#fff',
  },
 
  addressListContainer: {
    width: '100%',
  },
  addressRadioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginBottom: 12,
    width: '100%', // Makes cards fill the modal width
  },
  activeRadioRow: {
    borderColor: '#001F54',
    borderWidth: 1.5,
  },
  radioIcon: {
    marginTop: 2, // Aligns icon with the "home" text
  },

  // ... rest of your existing styles ...
  
 modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    // Large device defaults
    width: 1284.5,
    height: 420,
    boxSizing: 'border-box',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 15,
  },
  addressListContainer: {
    width: '100%',
  },
  addressRadioRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
    // No highlight or outline added here
  },
  modalAddressInfo: {
    // Large device info part
    width: 611.25,
    height: 128,
    borderWidth: 1,
    borderColor: 'rgba(71, 71, 71, 1)', // Red
    borderStyle: 'solid',         // Dashed
    borderRadius: 10,
    padding: 12,
    justifyContent: 'center',
    boxSizing: 'border-box',
  },
  modalAddressLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 2,
  },
  modalAddressText: {
    fontSize: 13,
    color: '#444',
    lineHeight: 18,
  },
  radioIcon: {
    marginTop: 6,
    marginRight: 10,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 10,
  },
  modalAddBtn: {
    backgroundColor: '#001F54',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
  modalCloseBtn: {
    backgroundColor: '#001F54',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
  modalBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyAddressState: {
    padding: 40,
    alignItems: 'center',
  },
  noAddressText: {
    marginTop: 10,
    color: '#666',
  },
  
  emptyAddressState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noAddressText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },

});