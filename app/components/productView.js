import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore';

export default function ProductsView() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 1024;
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [activeMobileIndex, setActiveMobileIndex] = useState(null); 
  const animValues = useRef([]).current;

  useEffect(() => {
    fetchProducts();
  }, []);

 const fetchProducts = async () => {
  try {
    const res = await fetch(`${BASE_URL}/product.featured&currency=INR`);
    
    // 1. Get the response as raw text first
    const responseText = await res.text();

    // 2. Use your custom logic to find the start of the actual JSON {
    const jsonStart = responseText.indexOf('{');
    
    if (jsonStart !== -1) {
      // 3. Extract only the JSON part and parse it
      const cleanJson = JSON.parse(responseText.substring(jsonStart));
      
      if (Array.isArray(cleanJson?.data)) {
        const list = cleanJson.data.slice(0, 4);
        list.forEach((_, i) => {
          animValues[i] = new Animated.Value(0);
        });
        setProducts(list);
      }
    } else {
      console.error('Invalid JSON response format (No "{" found)');
    }
  } catch (e) {
    console.error('API ERROR', e);
  }
};

  const animateTo = (index, value) => {
    if (!animValues[index]) return;
    Animated.timing(animValues[index], {
      toValue: value,
      duration: 350,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: false,
    }).start();
  };

  const onHoverIn = (index) => {
    if (Platform.OS !== 'web' || isMobile) return;
    animateTo(index, 1);
  };

  const onHoverOut = (index) => {
    if (Platform.OS !== 'web' || isMobile) return;
    animateTo(index, 0);
  };

  /* ================================
     ✅ MOBILE VERTICAL EXPANSION
     ================================ */
  const handleCardPress = (index) => {
    if (!isMobile) return;
    
    if (activeMobileIndex === index) {
      // If already open, close it
      animateTo(index, 0);
      setActiveMobileIndex(null);
    } else {
      // Close previous card if one is open
      if (activeMobileIndex !== null) {
        animateTo(activeMobileIndex, 0);
      }
      // Open selected card
      animateTo(index, 1);
      setActiveMobileIndex(index);
    }
  };

  const getDefaultOption = (product) => {
    // Check if options exist and have values
    if (
      !product.options ||
      product.options.length === 0 ||
      !product.options[0].product_option_value ||
      product.options[0].product_option_value.length === 0
    ) {
      return null;
    }

    // Capture the Parent ID (e.g., 239) and the Value ID (e.g., 502)
    const parentOption = product.options[0];
    const optionValue = parentOption.product_option_value[0];

    return {
      option_id: String(parentOption.product_option_id), 
      value_id: String(optionValue.product_option_value_id), 
      unit: optionValue.name,
      price: `₹${parseFloat(optionValue.price || product.price || 0).toFixed(0)}`,
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: isMobile ? 30 : 42 }]}>
          Our Products
        </Text>
        <Text style={styles.subtitle}>
          Our flagship product, fresh milk, is the epitome of wholesome goodness. Straight from the udders to your table, it's packed with essential nutrients like calcium, protein, and vitamins, making it a cornerstone of a healthy diet.
        </Text>
      </View>

      <View style={[styles.productsWrapper, isMobile && styles.productsWrapperMobile]}>
        {products.map((product, index) => {
          const anim = animValues[index] || new Animated.Value(0);

          const flexAnim = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.45],
          });

          const bgColor = anim.interpolate({
            inputRange: [0, 1],
            outputRange: ['#f2eee1', '#02225d'],
          });

          const textColor = anim.interpolate({
            inputRange: [0, 1],
            outputRange: ['#000', '#fff'],
          });

          const detailsHeight = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 200], 
          });

          const opacityValue = anim.interpolate({
            inputRange: [0.2, 1], 
            outputRange: [0, 1],
          });

          const option = getDefaultOption(product);

          return (
            <Animated.View
              key={product.product_id || index}
              style={[
                styles.productCard,
                {
                  backgroundColor: bgColor,
                  flex: isMobile ? undefined : flexAnim,
                  width: isMobile ? '100%' : undefined,
                  borderRightWidth: isMobile ? 0 : index === products.length - 1 ? 0 : 1,
                  borderBottomWidth: (isMobile && index !== products.length - 1) ? 1 : 0,
                  borderColor: '#d2caca'
                },
              ]}
            >
              <TouchableOpacity
                activeOpacity={1}
                onPress={() => handleCardPress(index)}
                onMouseEnter={() => onHoverIn(index)}
                onMouseLeave={() => onHoverOut(index)}
                style={styles.cardInner}
              >
                <View style={styles.textContainer}>
                  <Animated.Text style={[styles.productName, { color: textColor }]}>
                    {product.name}
                  </Animated.Text>

                  <Animated.View
                    style={{
                      height: detailsHeight,
                      opacity: opacityValue,
                      overflow: 'hidden',
                    }}
                  >
                    <Text style={styles.stars}>★★★★★</Text>
                    <Text style={styles.description}>
                      {product.description?.replace(/<[^>]*>/g, '').slice(0, 102)}…
                    </Text>

                    {option && (
                      <View style={styles.actionRow}>
                        <View style={styles.priceContainer}>
                          <Text style={styles.volumeLabel}>{option.unit}</Text>
                          <Text style={styles.priceValue}>{option.price}</Text>
                        </View>

                        <TouchableOpacity
                          style={styles.addToCartButton}
                          onPress={() => {
                            if (user?.customer_id) {
                              router.push({
                                pathname: '/product/subscribe',
                                params: { 
                                  product_id: product.product_id,
                                  name: product.name,
                                  price: option.price,
                                  volume: option.unit,
                                  image: product.thumb || product.image,
                                  // ✅ Fixed: Passing correct IDs to SubscribePage
                                  productOptionId: option.option_id,
                                  optionValueId: option.value_id
                                },
                              });
                            } else {
                              router.push('/signin');
                            }
                          }}
                        >
                          <Text style={styles.addToCartText}>ADD TO CART</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </Animated.View>
                </View>

                <View style={styles.imageWrapper}>
                  <Image
                    source={{ uri: product.thumb || product.image }}
                    style={styles.productImage}
                    resizeMode="contain"
                  />
                </View>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>

      <TouchableOpacity
        style={styles.allProductsButton}
        onPress={() => router.push('/products')}
      >
        <Text style={styles.allProductsText}>ALL PRODUCTS</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    width: '100%',
    alignItems: 'center',
    paddingVertical: 50,
  },
  header: {
    width: '90%',
    maxWidth: 850,
    marginBottom: 35,
    alignItems: 'center',
  },
  title: {
    fontWeight: '700',
    color: '#000000',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#1c1c1c',
    textAlign: 'center',
    lineHeight: 22,
  },
  productsWrapper: {
    flexDirection: 'row',
    width: '94%',
    maxWidth: 1100,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#b8b8b8',
    backgroundColor: '#f2eee1',
    marginBottom: 40,
    minHeight: 460,
  },
  productsWrapperMobile: {
    flexDirection: 'column',
    minHeight: 0,
  },
  productCard: {},
  cardInner: {
    padding: 20,
    flex: 1,
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
  },
  productName: {
    fontSize: 20,
    fontWeight: '500',
    marginBottom: 6,
  },
  stars: {
    color: '#FFD700',
    fontSize: 12,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
    marginBottom: 5,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    paddingTop: 10,
  },
  priceContainer: {
    alignItems: 'flex-start',
  },
  volumeLabel: {
    color: '#ccc',
    fontSize: 11,
    fontWeight: '600',
  },
  priceValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  addToCartButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addToCartText: {
    color: '#02225d',
    fontWeight: '700',
    fontSize: 11,
  },
  imageWrapper: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  productImage: {
    width: '90%',
    height: '100%',
  },
  allProductsButton: {
    backgroundColor: '#02225d',
    paddingVertical: 12,
    paddingHorizontal: 35,
    borderRadius: 8,
  },
  allProductsText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
});