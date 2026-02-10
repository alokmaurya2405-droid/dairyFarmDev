import { FontAwesome } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import SootheHeader from "../components/SootheHeader";

const NAVY = "#001F54";
const BEIGE = "#F2EFE1";
const LIGHT_BORDER = "#E0E0E0";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  
  // RESPONSIVE BREAKPOINTS - More precise for 375px width
  const isVerySmall = width < 380; // Covers 375px devices
  const isSmallPhone = width < 400; // Small phones
  const isMobile = width < 768; // Phones
  const isTablet = width >= 768 && width < 1024; // Tablets
  const isDesktop = width >= 1024; // Desktop
  
  // For 375x800 specific adjustments
  const is375x800 = width >= 370 && width <= 380 && height >= 790 && height <= 810;

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("WHAT");
  const [selectedOption, setSelectedOption] = useState(null);
  const [finalPrice, setFinalPrice] = useState(0);

  useEffect(() => {
    if (id) fetchProduct(id);
  }, [id]);

  const fetchProduct = async (productId) => {
    try {
      const res = await fetch(
        `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/product_detail&product_id=${productId}&currency=INR&lang=en`
      );
      const json = await res.json();
      const data = json?.data?.[0];
      setProduct(data);

      const firstOption = data?.options?.[0]?.product_option_value?.[0];
      if (firstOption) {
        setSelectedOption(firstOption);
        calculatePrice(data.price, firstOption);
      } else {
        setFinalPrice(parseInt(data.price));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderNow = () => {
    if (!product) return;

    const optionId = product.options?.[0]?.product_option_id;
    const valueId = selectedOption?.product_option_value_id;
    
    router.push({
      pathname: "product/subscribe",
      params: {
        product_id: product.product_id,
        name: product.name,
        price: finalPrice,
        image: product.image,
        // Using correct DD-MM-YYYY format
        start_date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'), 
        // Using correct nested {id: val} format
        options: JSON.stringify(optionId ? { [optionId]: valueId } : {}), 
        subscription_interval: "1",
        delivery_time: "12:30",
      },
    });
  };

  const calculatePrice = (base, option) => {
    const basePrice = Number(String(base).replace(/[^\d.]/g, ""));
    const optionPrice = Number(option.price);
    setFinalPrice(
      option.price_prefix === "-"
        ? basePrice - optionPrice
        : basePrice + optionPrice
    );
  };

  const cleanHTML = (html) =>
    html
      ?.replace(/<[^>]*>/g, " ")
      .trim() || "";

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={NAVY} /></View>;
  if (!product) return <View style={styles.center}><Text>Product not found</Text></View>;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView 
        contentContainerStyle={[
          styles.page,
          isVerySmall && styles.pageVerySmall,
          isSmallPhone && styles.pageSmallPhone,
          isMobile && styles.pageMobile,
          isTablet && styles.pageTablet,
          is375x800 && styles.page375x800
        ]}
        showsVerticalScrollIndicator={false}
      >
          <SootheHeader />
        {/* ================= HERO SECTION ================= */}
        <View style={[
          styles.hero, 
          isMobile && styles.heroMobile,
          isTablet && styles.heroTablet,
          isVerySmall && styles.heroVerySmall,
          isSmallPhone && styles.heroSmallPhone,
          is375x800 && styles.hero375x800
        ]}>
          
          {/* 1. THUMBNAILS (Left) */}
          {!isVerySmall && !isSmallPhone && (
            <View style={[
              styles.thumbColumn, 
              isMobile && styles.thumbRowMobile,
              isTablet && styles.thumbColumnTablet,
            ]}>
              <View style={styles.thumbWrapperActive}>
                <Image source={{ uri: product.image }} style={styles.thumb} resizeMode="contain" />
              </View>
              {product?.additional_images?.slice(0, 1).map((img, idx) => (
                <View key={idx} style={styles.thumbWrapper}>
                  <Image source={{ uri: img }} style={styles.thumb} resizeMode="contain" />
                </View>
              ))}
            </View>
          )}

          {/* 2. MAIN IMAGE CIRCLE (Center) */}
          <View style={[
            styles.imageContainer,
            isMobile && styles.imageContainerMobile,
            isTablet && styles.imageContainerTablet,
            isSmallPhone && styles.imageContainerSmallPhone,
            is375x800 && styles.imageContainer375x800
          ]}>
            <View style={[
              styles.imageCircle, 
              isMobile && styles.imageCircleMobile,
              isTablet && styles.imageCircleTablet,
              isVerySmall && styles.imageCircleVerySmall,
              isSmallPhone && styles.imageCircleSmallPhone,
              is375x800 && styles.imageCircle375x800
            ]}>
              <Image
                source={{ uri: product.image }}
                style={[
                  styles.mainImage,
                  isVerySmall && styles.mainImageVerySmall,
                  isSmallPhone && styles.mainImageSmallPhone
                ]}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* 3. PRODUCT DETAILS (Right) */}
          <View style={[
            styles.details,
            isMobile && styles.detailsMobile,
            isTablet && styles.detailsTablet,
            isVerySmall && styles.detailsVerySmall,
            isSmallPhone && styles.detailsSmallPhone,
            is375x800 && styles.details375x800
          ]}>
            <Text style={[
              styles.title,
              isMobile && styles.titleMobile,
              isTablet && styles.titleTablet,
              isVerySmall && styles.titleVerySmall,
              isSmallPhone && styles.titleSmallPhone,
              is375x800 && styles.title375x800
            ]}>{product.name}</Text>
            
            <View style={[
              styles.ratingRow,
              isSmallPhone && styles.ratingRowSmallPhone
            ]}>
              <Text style={[
                styles.stars,
                isVerySmall && styles.starsVerySmall,
                isSmallPhone && styles.starsSmallPhone
              ]}>★★★★★</Text>
              <Text style={[
                styles.ratingLabel,
                isVerySmall && styles.ratingLabelVerySmall,
                isSmallPhone && styles.ratingLabelSmallPhone
              ]}> 0/5 (0 Rating)</Text>
            </View>

            <Text style={[
              styles.desc,
              isMobile && styles.descMobile,
              isTablet && styles.descTablet,
              isVerySmall && styles.descVerySmall,
              isSmallPhone && styles.descSmallPhone,
              is375x800 && styles.desc375x800
            ]}>
              {cleanHTML(product.description).substring(0, 100)}...
            </Text>

            <Text style={[
              styles.priceLabel,
              isVerySmall && styles.priceLabelVerySmall,
              isSmallPhone && styles.priceLabelSmallPhone
            ]}>
              Price : <Text style={[
                styles.priceValue,
                isMobile && styles.priceValueMobile,
                isVerySmall && styles.priceValueVerySmall,
                isSmallPhone && styles.priceValueSmallPhone
              ]}>₹{finalPrice}</Text>
            </Text>

            <View style={[
              styles.optionsRow,
              isVerySmall && styles.optionsRowVerySmall,
              isSmallPhone && styles.optionsRowSmallPhone,
              is375x800 && styles.optionsRow375x800
            ]}>
              {product?.options?.[0]?.product_option_value?.map((opt) => (
                <Pressable
                    key={opt.product_option_value_id}
                    onPress={() => {
                      setSelectedOption(opt);
                      calculatePrice(product.price, opt);
                    }}
                  style={[
                    styles.optionBtn,
                    isVerySmall && styles.optionBtnVerySmall,
                    isSmallPhone && styles.optionBtnSmallPhone,
                    selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActive,
                  ]}
                >
                  <Text style={[
                    styles.optionBtnText,
                    isVerySmall && styles.optionBtnTextVerySmall,
                    isSmallPhone && styles.optionBtnTextSmallPhone,
                    selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActiveText
                  ]}>{opt.name}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[
              styles.stock,
              isVerySmall && styles.stockVerySmall,
              isSmallPhone && styles.stockSmallPhone
            ]}>In Stock</Text>

            <View style={[
              styles.actionRow,
              isMobile && styles.actionRowMobile,
              isVerySmall && styles.actionRowVerySmall,
              isSmallPhone && styles.actionRowSmallPhone,
              is375x800 && styles.actionRow375x800
            ]}>
              <Pressable onPress={handleOrderNow} style={[
                styles.orderBtn,
                isMobile && styles.orderBtnMobile,
                isVerySmall && styles.orderBtnVerySmall,
                isSmallPhone && styles.orderBtnSmallPhone,
                is375x800 && styles.orderBtn375x800
              ]}>
                <Text style={[
                  styles.orderText,
                  isMobile && styles.orderTextMobile,
                  isVerySmall && styles.orderTextVerySmall,
                  isSmallPhone && styles.orderTextSmallPhone
                ]}>ORDER NOW</Text>
              </Pressable>
              <Pressable style={[
                styles.shareBtn,
                isVerySmall && styles.shareBtnVerySmall,
                isSmallPhone && styles.shareBtnSmallPhone
              ]}>
                <FontAwesome 
                  name="share-alt" 
                  size={isVerySmall ? 14 : isSmallPhone ? 16 : 18} 
                  color="#fff" 
                />
              </Pressable>
            </View>
          </View>
        </View>

        {/* ================= TABS SECTION ================= */}
        <View style={[
          styles.tabsContainer,
          isMobile && styles.tabsContainerMobile,
          isVerySmall && styles.tabsContainerVerySmall,
          isSmallPhone && styles.tabsContainerSmallPhone
        ]}>
          <View style={[
            styles.tabsWrap,
            isMobile && styles.tabsWrapMobile,
            isVerySmall && styles.tabsWrapVerySmall,
            isSmallPhone && styles.tabsWrapSmallPhone,
            is375x800 && styles.tabsWrap375x800
          ]}>
            {["WHAT", "INSIDE", "RECIPE"].map((t) => (
              <Pressable
                key={t}
                onPress={() => setActiveTab(t)}
                style={[
                  styles.tab,
                  isVerySmall && styles.tabVerySmall,
                  isSmallPhone && styles.tabSmallPhone,
                  activeTab === t && styles.tabActive,
                ]}
              >
                <Text style={[
                  styles.tabText,
                  isMobile && styles.tabTextMobile,
                  isVerySmall && styles.tabTextVerySmall,
                  isSmallPhone && styles.tabTextSmallPhone,
                  activeTab === t && styles.tabTextActive
                ]}>
                  {t === "WHAT" ? "WHAT IS IT?" : t === "INSIDE" ? "WHAT IS INSIDE" : "TRY RECIPE"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ================= CONTENT CARD ================= */}
        <View style={[
          styles.contentCard,
          isMobile && styles.contentCardMobile,
          isTablet && styles.contentCardTablet,
          isVerySmall && styles.contentCardVerySmall,
          isSmallPhone && styles.contentCardSmallPhone,
          is375x800 && styles.contentCard375x800
        ]}>
          <Text style={[
            styles.contentHeading,
            isMobile && styles.contentHeadingMobile,
            isVerySmall && styles.contentHeadingVerySmall,
            isSmallPhone && styles.contentHeadingSmallPhone
          ]}>
            {product.name} {activeTab === "RECIPE" ? "Recipe" : "Details"}:
          </Text>
          {product?.[activeTab === "WHAT" ? "description" : activeTab === "INSIDE" ? "what_is_inside" : "try_receipe"]
            ?.replace(/<[^>]*>/g, "\n")
            .split("\n")
            .map(t => t.trim())
            .filter(Boolean)
            .map((line, i) => (
              <View key={i} style={[
                styles.bulletRow,
                isVerySmall && styles.bulletRowVerySmall,
                isSmallPhone && styles.bulletRowSmallPhone
              ]}>
                <Text style={[
                  styles.bulletDot,
                  isVerySmall && styles.bulletDotVerySmall,
                  isSmallPhone && styles.bulletDotSmallPhone
                ]}>•</Text>
                <Text style={[
                  styles.bulletText,
                  isMobile && styles.bulletTextMobile,
                  isVerySmall && styles.bulletTextVerySmall,
                  isSmallPhone && styles.bulletTextSmallPhone
                ]}>{line}</Text>
              </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { 
    width: '100%', 
    paddingBottom: 100, 
    alignItems: 'center',
    paddingHorizontal: 0
  },
  pageVerySmall: { paddingBottom: 60 },
  pageSmallPhone: { paddingHorizontal: 0, paddingBottom: 70 },
  pageMobile: { paddingHorizontal: 0, paddingBottom: 80 },
  pageTablet: { paddingBottom: 90 },
  page375x800: { paddingBottom: 50 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  hero: { flexDirection: "row", paddingTop: 40, width: '100%', maxWidth: 1200, justifyContent: 'center', paddingHorizontal: 40 },
  heroMobile: { flexDirection: "column", alignItems: 'center', paddingTop: 20, paddingHorizontal: 0 },
  heroTablet: { paddingHorizontal: 30, paddingTop: 30 },
  heroVerySmall: { paddingTop: 15, paddingHorizontal: 0 },
  heroSmallPhone: { paddingTop: 10, paddingHorizontal: 0 },
  hero375x800: { paddingTop: 8, paddingHorizontal: 0 },
  thumbColumn: { width: 80, gap: 15, alignItems: 'center' },
  thumbColumnTablet: { width: 70, gap: 12 },
  thumbRowMobile: { flexDirection: 'row', width: '100%', justifyContent: 'center', marginBottom: 20 },
  thumbWrapper: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: '#ccc', justifyContent: 'center', alignItems: 'center' },
  thumbWrapperActive: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: NAVY, justifyContent: 'center', alignItems: 'center' },
  thumb: { width: '70%', height: '70%' },
  imageContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  imageContainerMobile: { marginVertical: 15 },
  imageContainerTablet: { marginHorizontal: 20 },
  imageContainerSmallPhone: { marginVertical: 10 },
  imageContainer375x800: { marginVertical: 8 },
  imageCircle: { width: 380, height: 380, borderRadius: 190, backgroundColor: BEIGE, justifyContent: "center", alignItems: "center" },
  imageCircleMobile: { width: 280, height: 280, borderRadius: 140 },
  imageCircleTablet: { width: 320, height: 320, borderRadius: 160 },
  imageCircleVerySmall: { width: 240, height: 240, borderRadius: 120 },
  imageCircleSmallPhone: { width: 220, height: 220, borderRadius: 110 },
  imageCircle375x800: { width: 200, height: 200, borderRadius: 100 },
  mainImage: { width: '60%', height: '70%' },
  mainImageVerySmall: { width: '55%', height: '65%' },
  mainImageSmallPhone: { width: '50%', height: '60%' },
  details: { flex: 1.2, paddingLeft: 60 },
  detailsMobile: { paddingLeft: 0, paddingHorizontal: 20, width: '100%', alignItems: 'center' },
  detailsTablet: { paddingLeft: 40, flex: 1 },
  detailsVerySmall: { paddingHorizontal: 15, alignItems: 'center', width: '100%' },
  detailsSmallPhone: { paddingHorizontal: 12, alignItems: 'center', width: '100%' },
  details375x800: { paddingHorizontal: 8, alignItems: 'center', width: '100%' },
  title: { fontSize: 42, fontWeight: "900", color: "#000", marginBottom: 8, letterSpacing: -0.5, textAlign: 'center' },
  titleMobile: { fontSize: 32, textAlign: 'center', marginBottom: 10 },
  titleTablet: { fontSize: 36 },
  titleVerySmall: { fontSize: 26, textAlign: 'center', marginBottom: 8 },
  titleSmallPhone: { fontSize: 24, marginBottom: 6 },
  title375x800: { fontSize: 22, marginBottom: 5 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, justifyContent: 'center' },
  ratingRowSmallPhone: { marginBottom: 15 },
  stars: { color: '#D4D4D4', fontSize: 16 },
  starsVerySmall: { fontSize: 14 },
  starsSmallPhone: { fontSize: 13 },
  ratingLabel: { color: '#666', fontSize: 13 },
  ratingLabelVerySmall: { fontSize: 12 },
  ratingLabelSmallPhone: { fontSize: 11 },
  desc: { fontSize: 15, color: '#333', lineHeight: 22, marginBottom: 25, maxWidth: 450, textAlign: 'center' },
  descMobile: { textAlign: 'center', maxWidth: '100%', fontSize: 14, lineHeight: 20, marginBottom: 20 },
  descTablet: { maxWidth: 400, textAlign: 'center' },
  descVerySmall: { fontSize: 13, lineHeight: 18, marginBottom: 15 },
  descSmallPhone: { fontSize: 12, lineHeight: 17, marginBottom: 12 },
  desc375x800: { fontSize: 11.5, lineHeight: 16, marginBottom: 10 },
  priceLabel: { fontSize: 18, color: '#000', marginBottom: 15, textAlign: 'center' },
  priceLabelVerySmall: { fontSize: 16, marginBottom: 12 },
  priceLabelSmallPhone: { fontSize: 15, marginBottom: 10 },
  priceValue: { fontWeight: "900", fontSize: 24 },
  priceValueMobile: { fontSize: 22 },
  priceValueVerySmall: { fontSize: 20 },
  priceValueSmallPhone: { fontSize: 19 },
  optionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20, justifyContent: 'center' },
  optionsRowVerySmall: { gap: 8, justifyContent: 'center' },
  optionsRowSmallPhone: { gap: 6, justifyContent: 'center' },
  optionsRow375x800: { gap: 5, justifyContent: 'center' },
  optionBtn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8, borderWidth: 1, borderColor: '#D1D1D1', backgroundColor: '#fff' },
  optionBtnVerySmall: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 6 },
  optionBtnSmallPhone: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 5, marginBottom: 5 },
  optionActive: { borderColor: NAVY, backgroundColor: '#F0F4FF' },
  optionBtnText: { fontSize: 12, color: '#444', fontWeight: '700' },
  optionBtnTextVerySmall: { fontSize: 11 },
  optionBtnTextSmallPhone: { fontSize: 10 },
  optionActiveText: { color: NAVY },
  stock: { color: "#2E7D32", fontWeight: "800", marginBottom: 20, fontSize: 15, textAlign: 'center' },
  stockVerySmall: { fontSize: 14, marginBottom: 15 },
  stockSmallPhone: { fontSize: 13, marginBottom: 12 },
  actionRow: { flexDirection: "row", gap: 12, width: '100%', maxWidth: 400, justifyContent: 'center' },
  actionRowMobile: { width: '100%', justifyContent: 'center', paddingHorizontal: 20 },
  actionRowVerySmall: { gap: 10, flexDirection: 'row', width: '100%', maxWidth: 350 },
  actionRowSmallPhone: { gap: 8, flexDirection: 'row', width: '100%', maxWidth: 320, paddingHorizontal: 10 },
  actionRow375x800: { gap: 6, flexDirection: 'row', width: '100%', maxWidth: 300, paddingHorizontal: 5 },
  orderBtn: { backgroundColor: NAVY, paddingVertical: 15, paddingHorizontal: 45, borderRadius: 8, minWidth: 180 },
  orderBtnMobile: { paddingVertical: 12, paddingHorizontal: 35, flex: 1, minWidth: 0, maxWidth: 250 },
  orderBtnVerySmall: { paddingVertical: 10, paddingHorizontal: 25, borderRadius: 6, flex: 1, minWidth: 0 },
  orderBtnSmallPhone: { paddingVertical: 9, paddingHorizontal: 20, borderRadius: 6, flex: 1, minWidth: 0 },
  orderBtn375x800: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 5, flex: 1, minWidth: 0 },
  orderText: { color: "#fff", fontWeight: "900", fontSize: 14, letterSpacing: 0.5, textAlign: 'center' },
  orderTextMobile: { fontSize: 13 },
  orderTextVerySmall: { fontSize: 12 },
  orderTextSmallPhone: { fontSize: 11 },
  shareBtn: { backgroundColor: "#2B66C3", width: 50, height: 50, borderRadius: 8, alignItems: "center", justifyContent: "center", flexShrink: 0 },
  shareBtnVerySmall: { width: 45, height: 45 },
  shareBtnSmallPhone: { width: 40, height: 40 },
  tabsContainer: { width: '100%', alignItems: 'center', marginVertical: 40 },
  tabsContainerMobile: { marginVertical: 30 },
  tabsContainerVerySmall: { marginVertical: 25 },
  tabsContainerSmallPhone: { marginVertical: 20 },
  tabsWrap: { flexDirection: "row", backgroundColor: BEIGE, padding: 6, borderRadius: 14, flexWrap: 'wrap' },
  tabsWrapMobile: { padding: 5, borderRadius: 12 },
  tabsWrapVerySmall: { padding: 4, borderRadius: 10, flexDirection: 'row', width: '100%', maxWidth: 350 },
  tabsWrapSmallPhone: { padding: 3, borderRadius: 8, width: '100%', maxWidth: 320 },
  tabsWrap375x800: { padding: 3, borderRadius: 7, width: '100%', maxWidth: 300 },
  tab: { paddingVertical: 14, paddingHorizontal: 30, borderRadius: 12, flex: 1, minWidth: 100, alignItems: 'center' },
  tabVerySmall: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 10, flex: 1, minWidth: 80 },
  tabSmallPhone: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, flex: 1, minWidth: 70 },
  tabActive: { backgroundColor: NAVY },
  tabText: { fontWeight: "900", fontSize: 13, color: '#000', textAlign: 'center' },
  tabTextMobile: { fontSize: 12 },
  tabTextVerySmall: { fontSize: 11 },
  tabTextSmallPhone: { fontSize: 10 },
  tabTextActive: { color: "#fff" },
  contentCard: { width: '90%', maxWidth: 1100, padding: 45, borderRadius: 25, borderWidth: 1, borderColor: LIGHT_BORDER, backgroundColor: "#fff" },
  contentCardMobile: { width: '100%', padding: 30, borderRadius: 20 },
  contentCardTablet: { width: '95%', padding: 35 },
  contentCardVerySmall: { padding: 25, borderRadius: 18 },
  contentCardSmallPhone: { padding: 20, borderRadius: 15 },
  contentCard375x800: { padding: 15, borderRadius: 12 },
  contentHeading: { fontSize: 22, fontWeight: '900', marginBottom: 25, color: '#000', textAlign: 'center' },
  contentHeadingMobile: { fontSize: 20, marginBottom: 20 },
  contentHeadingVerySmall: { fontSize: 18, marginBottom: 15 },
  contentHeadingSmallPhone: { fontSize: 17, marginBottom: 12 },
  bulletRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-start' },
  bulletRowVerySmall: { marginBottom: 10 },
  bulletRowSmallPhone: { marginBottom: 8 },
  bulletDot: { width: 25, fontSize: 18, fontWeight: '900', marginTop: 2 },
  bulletDotVerySmall: { width: 20, fontSize: 16 },
  bulletDotSmallPhone: { width: 18, fontSize: 15 },
  bulletText: { flex: 1, fontSize: 16, lineHeight: 26, color: '#333', flexWrap: 'wrap' },
  bulletTextMobile: { fontSize: 15, lineHeight: 24 },
  bulletTextVerySmall: { fontSize: 14, lineHeight: 22 },
  bulletTextSmallPhone: { fontSize: 13, lineHeight: 20 },
});
















// import { FontAwesome } from "@expo/vector-icons";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   Image,
//   Pressable,
//   ScrollView,
//   StyleSheet,
//   Text,
//   useWindowDimensions,
//   View,
// } from "react-native";
// import SootheHeader from "../components/SootheHeader";

// const NAVY = "#001F54";
// const BEIGE = "#F2EFE1";
// const LIGHT_BORDER = "#E0E0E0";

// export default function ProductDetailScreen() {
//   const { id } = useLocalSearchParams();
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const isMobile = width < 768;

//   const [loading, setLoading] = useState(true);
//   const [product, setProduct] = useState(null);
//   const [activeTab, setActiveTab] = useState("WHAT");
//   const [selectedOption, setSelectedOption] = useState(null);
//   const [finalPrice, setFinalPrice] = useState(0);

//   useEffect(() => {
//     if (id) fetchProduct(id);
//   }, [id]);

//   const fetchProduct = async (productId) => {
//     try {
//       const res = await fetch(
//         `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/product_detail&product_id=${productId}&currency=INR&lang=en`
//       );
//       const json = await res.json();
//       const data = json?.data?.[0];
//       setProduct(data);

//       const firstOption = data?.options?.[0]?.product_option_value?.[0];
//       if (firstOption) {
//         setSelectedOption(firstOption);
//         calculatePrice(data.price, firstOption);
//       } else {
//         setFinalPrice(parseInt(data.price));
//       }
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const calculatePrice = (base, option) => {
//     const basePrice = Number(String(base).replace(/[^\d.]/g, ""));
//     const optionPrice = Number(option.price);
//     setFinalPrice(
//       option.price_prefix === "-"
//         ? basePrice - optionPrice
//         : basePrice + optionPrice
//     );
//   };

//   const cleanHTML = (html) =>
//     html
//       ?.replace(/<[^>]*>/g, " ")
//       .trim() || "";

//   if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={NAVY} /></View>;
//   if (!product) return <View style={styles.center}><Text>Product not found</Text></View>;

//   return (
//     <View style={{ flex: 1, backgroundColor: "#fff" }}>
//       <SootheHeader />
//       <ScrollView contentContainerStyle={styles.page}>
        
//         {/* ================= HERO SECTION ================= */}
//         <View style={[styles.hero, isMobile && styles.heroMobile]}>
          
//           {/* 1. THUMBNAILS (Left) */}
//           <View style={[styles.thumbColumn, isMobile && styles.thumbRowMobile]}>
//             <View style={styles.thumbWrapperActive}>
//               <Image source={{ uri: product.image }} style={styles.thumb} resizeMode="contain" />
//             </View>
//             {product?.additional_images?.slice(0, 1).map((img, idx) => (
//               <View key={idx} style={styles.thumbWrapper}>
//                 <Image source={{ uri: img }} style={styles.thumb} resizeMode="contain" />
//               </View>
//             ))}
//           </View>

//           {/* 2. MAIN IMAGE CIRCLE (Center) */}
//           <View style={styles.imageContainer}>
//             <View style={[styles.imageCircle, isMobile && styles.imageCircleMobile]}>
//               <Image
//                 source={{ uri: product.image }}
//                 style={styles.mainImage}
//                 resizeMode="contain"
//               />
//             </View>
//           </View>

//           {/* 3. PRODUCT DETAILS (Right) */}
//           <View style={styles.details}>
//             <Text style={styles.title}>{product.name}</Text>
            
//             <View style={styles.ratingRow}>
//               <Text style={styles.stars}>★★★★★</Text>
//               <Text style={styles.ratingLabel}> 0/5 (0 Rating)</Text>
//             </View>

//             {/* DESCRIPTION: Limited to ~100 characters as requested */}
//             <Text style={styles.desc}>
//               {cleanHTML(product.description).substring(0, 100)}...
//             </Text>

//             <Text style={styles.priceLabel}>
//               Price : <Text style={styles.priceValue}>₹{finalPrice}</Text>
//             </Text>

//             {/* DYNAMIC OPTIONS */}
//             <View style={styles.optionsRow}>
//               {product?.options?.[0]?.product_option_value?.map((opt) => (
//                 <Pressable
//                   key={opt.product_option_value_id}
//                   onPress={() => {
//                     setSelectedOption(opt);
//                     calculatePrice(product.price, opt);
//                   }}
//                   style={[
//                     styles.optionBtn,
//                     selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActive,
//                   ]}
//                 >
//                   <Text style={[
//                     styles.optionBtnText,
//                     selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActiveText
//                   ]}>{opt.name}</Text>
//                 </Pressable>
//               ))}
//             </View>

//             <Text style={styles.stock}>In Stock</Text>

//             <View style={styles.actionRow}>
//               <Pressable style={styles.orderBtn}>
//                 <Text style={styles.orderText}>ORDER NOW</Text>
//               </Pressable>
//               <Pressable style={styles.shareBtn}>
//                 <FontAwesome name="share-alt" size={18} color="#fff" />
//               </Pressable>
//             </View>
//           </View>
//         </View>

//         {/* ================= TABS SECTION ================= */}
//         <View style={styles.tabsContainer}>
//           <View style={styles.tabsWrap}>
//             {["WHAT", "INSIDE", "RECIPE"].map((t) => (
//               <Pressable
//                 key={t}
//                 onPress={() => setActiveTab(t)}
//                 style={[styles.tab, activeTab === t && styles.tabActive]}
//               >
//                 <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
//                   {t === "WHAT" ? "WHAT IS IT?" : t === "INSIDE" ? "WHAT IS INSIDE" : "TRY RECIPE"}
//                 </Text>
//               </Pressable>
//             ))}
//           </View>
//         </View>

//         {/* ================= CONTENT CARD ================= */}
//         <View style={styles.contentCard}>
//           <Text style={styles.contentHeading}>
//             {product.name} {activeTab === "RECIPE" ? "Recipe" : "Details"}:
//           </Text>
//           {product?.[activeTab === "WHAT" ? "description" : activeTab === "INSIDE" ? "what_is_inside" : "try_receipe"]
//             ?.replace(/<[^>]*>/g, "\n")
//             .split("\n")
//             .map(t => t.trim())
//             .filter(Boolean)
//             .map((line, i) => (
//               <View key={i} style={styles.bulletRow}>
//                 <Text style={styles.bulletDot}>•</Text>
//                 <Text style={styles.bulletText}>{line}</Text>
//               </View>
//           ))}
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   page: { 
//     paddingBottom: 100, 
//     alignItems: 'center',
//     paddingHorizontal: 20 // Added side padding for mobile
//   },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },

//   hero: { 
//     flexDirection: "row", 
//     paddingTop: 60, 
//     width: '100%', 
//     maxWidth: 1200, 
//     justifyContent: 'center',
//     paddingHorizontal: 40 // Generous side padding for desktop centering
//   },
//   heroMobile: { flexDirection: "column", alignItems: 'center', paddingHorizontal: 10 },

//   // LEFT COLUMN: THUMBNAILS
//   thumbColumn: { width: 80, gap: 15, alignItems: 'center' },
//   thumbRowMobile: { flexDirection: 'row', width: '100%', justifyContent: 'center', marginBottom: 20 },
//   thumbWrapper: { 
//     width: 54, height: 54, borderRadius: 27, 
//     borderWidth: 1, borderColor: '#ccc', 
//     justifyContent: 'center', alignItems: 'center' 
//   },
//   thumbWrapperActive: { 
//     width: 54, height: 54, borderRadius: 27, 
//     borderWidth: 1, borderColor: NAVY, 
//     justifyContent: 'center', alignItems: 'center' 
//   },
//   thumb: { width: '70%', height: '70%' },

//   // CENTER COLUMN: IMAGE EMBLEM
//   imageContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
//   imageCircle: { 
//     width: 380, height: 380, borderRadius: 190, 
//     backgroundColor: BEIGE, 
//     justifyContent: "center", alignItems: "center" 
//   },
//   imageCircleMobile: { width: 280, height: 280, borderRadius: 140 },
//   mainImage: { width: '60%', height: '70%' },

//   // RIGHT COLUMN: PRODUCT DETAILS
//   details: { flex: 1.2, paddingLeft: 60 }, // Increased padding from center
//   detailsSectionMobile: { paddingLeft: 0, marginTop: 30, width: '100%' },
  
//   title: { 
//     fontSize: 42, // Bigger and bolder title
//     fontWeight: "900", 
//     color: "#000", 
//     marginBottom: 8,
//     letterSpacing: -0.5
//   },
//   ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
//   stars: { color: '#D4D4D4', fontSize: 16 },
//   ratingLabel: { color: '#666', fontSize: 13 },
  
//   desc: { 
//     fontSize: 15, 
//     color: '#333', 
//     lineHeight: 22, 
//     marginBottom: 25,
//     maxWidth: 450 // Prevents long lines for better readability
//   },
  
//   priceLabel: { fontSize: 18, color: '#000', marginBottom: 15 },
//   priceValue: { fontWeight: "900", fontSize: 24 }, // Bolder price

//   optionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
//   optionBtn: { 
//     paddingVertical: 10, paddingHorizontal: 18, 
//     borderRadius: 8, borderWidth: 1, borderColor: '#D1D1D1',
//     backgroundColor: '#fff'
//   },
//   optionActive: { borderColor: NAVY, backgroundColor: '#F0F4FF' },
//   optionBtnText: { fontSize: 12, color: '#444', fontWeight: '700' },
//   optionActiveText: { color: NAVY },

//   stock: { color: "#2E7D32", fontWeight: "800", marginBottom: 20, fontSize: 15 },
  
//   actionRow: { flexDirection: "row", gap: 12 },
//   orderBtn: { 
//     backgroundColor: NAVY, 
//     paddingVertical: 15, paddingHorizontal: 45, 
//     borderRadius: 8 
//   },
//   orderText: { color: "#fff", fontWeight: "900", fontSize: 14, letterSpacing: 0.5 },
//   shareBtn: { 
//     backgroundColor: "#2B66C3", width: 50, height: 50, 
//     borderRadius: 8, alignItems: "center", justifyContent: "center" 
//   },

//   // TABS
//   tabsContainer: { width: '100%', alignItems: 'center', marginVertical: 50 },
//   tabsWrap: { 
//     flexDirection: "row", backgroundColor: BEIGE, 
//     padding: 6, borderRadius: 14 
//   },
//   tab: { paddingVertical: 14, paddingHorizontal: 30, borderRadius: 12 },
//   tabActive: { backgroundColor: NAVY },
//   tabText: { fontWeight: "900", fontSize: 13, color: '#000' },
//   tabTextActive: { color: "#fff" },

//   // CONTENT CARD
//   contentCard: { 
//     width: '90%', maxWidth: 1100, 
//     padding: 45, borderRadius: 25, 
//     borderWidth: 1, borderColor: LIGHT_BORDER, 
//     backgroundColor: "#fff" 
//   },
//   contentHeading: { 
//     fontSize: 22, // Bigger and bolder card heading
//     fontWeight: '900', 
//     marginBottom: 25,
//     color: '#000'
//   },
//   bulletRow: { flexDirection: 'row', marginBottom: 12 },
//   bulletDot: { width: 25, fontSize: 18, fontWeight: '900' },
//   bulletText: { flex: 1, fontSize: 16, lineHeight: 26, color: '#333' },
// });