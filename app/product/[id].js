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
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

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
      <SootheHeader />
      <ScrollView contentContainerStyle={styles.page}>
        
        {/* ================= HERO SECTION ================= */}
        <View style={[styles.hero, isMobile && styles.heroMobile]}>
          
          {/* 1. THUMBNAILS (Left) */}
          <View style={[styles.thumbColumn, isMobile && styles.thumbRowMobile]}>
            <View style={styles.thumbWrapperActive}>
              <Image source={{ uri: product.image }} style={styles.thumb} resizeMode="contain" />
            </View>
            {product?.additional_images?.slice(0, 1).map((img, idx) => (
              <View key={idx} style={styles.thumbWrapper}>
                <Image source={{ uri: img }} style={styles.thumb} resizeMode="contain" />
              </View>
            ))}
          </View>

          {/* 2. MAIN IMAGE CIRCLE (Center) */}
          <View style={styles.imageContainer}>
            <View style={[styles.imageCircle, isMobile && styles.imageCircleMobile]}>
              <Image
                source={{ uri: product.image }}
                style={styles.mainImage}
                resizeMode="contain"
              />
            </View>
          </View>

          {/* 3. PRODUCT DETAILS (Right) */}
          <View style={styles.details}>
            <Text style={styles.title}>{product.name}</Text>
            
            <View style={styles.ratingRow}>
              <Text style={styles.stars}>★★★★★</Text>
              <Text style={styles.ratingLabel}> 0/5 (0 Rating)</Text>
            </View>

            {/* DESCRIPTION: Limited to ~100 characters as requested */}
            <Text style={styles.desc}>
              {cleanHTML(product.description).substring(0, 100)}...
            </Text>

            <Text style={styles.priceLabel}>
              Price : <Text style={styles.priceValue}>₹{finalPrice}</Text>
            </Text>

            {/* DYNAMIC OPTIONS */}
            <View style={styles.optionsRow}>
              {product?.options?.[0]?.product_option_value?.map((opt) => (
                <Pressable
                  key={opt.product_option_value_id}
                  onPress={() => {
                    setSelectedOption(opt);
                    calculatePrice(product.price, opt);
                  }}
                  style={[
                    styles.optionBtn,
                    selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActive,
                  ]}
                >
                  <Text style={[
                    styles.optionBtnText,
                    selectedOption?.product_option_value_id === opt.product_option_value_id && styles.optionActiveText
                  ]}>{opt.name}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.stock}>In Stock</Text>

            <View style={styles.actionRow}>
              <Pressable style={styles.orderBtn}>
                <Text style={styles.orderText}>ORDER NOW</Text>
              </Pressable>
              <Pressable style={styles.shareBtn}>
                <FontAwesome name="share-alt" size={18} color="#fff" />
              </Pressable>
            </View>
          </View>
        </View>

        {/* ================= TABS SECTION ================= */}
        <View style={styles.tabsContainer}>
          <View style={styles.tabsWrap}>
            {["WHAT", "INSIDE", "RECIPE"].map((t) => (
              <Pressable
                key={t}
                onPress={() => setActiveTab(t)}
                style={[styles.tab, activeTab === t && styles.tabActive]}
              >
                <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
                  {t === "WHAT" ? "WHAT IS IT?" : t === "INSIDE" ? "WHAT IS INSIDE" : "TRY RECIPE"}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ================= CONTENT CARD ================= */}
        <View style={styles.contentCard}>
          <Text style={styles.contentHeading}>
            {product.name} {activeTab === "RECIPE" ? "Recipe" : "Details"}:
          </Text>
          {product?.[activeTab === "WHAT" ? "description" : activeTab === "INSIDE" ? "what_is_inside" : "try_receipe"]
            ?.replace(/<[^>]*>/g, "\n")
            .split("\n")
            .map(t => t.trim())
            .filter(Boolean)
            .map((line, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{line}</Text>
              </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { 
    paddingBottom: 100, 
    alignItems: 'center',
    paddingHorizontal: 20 // Added side padding for mobile
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  hero: { 
    flexDirection: "row", 
    paddingTop: 60, 
    width: '100%', 
    maxWidth: 1200, 
    justifyContent: 'center',
    paddingHorizontal: 40 // Generous side padding for desktop centering
  },
  heroMobile: { flexDirection: "column", alignItems: 'center', paddingHorizontal: 10 },

  // LEFT COLUMN: THUMBNAILS
  thumbColumn: { width: 80, gap: 15, alignItems: 'center' },
  thumbRowMobile: { flexDirection: 'row', width: '100%', justifyContent: 'center', marginBottom: 20 },
  thumbWrapper: { 
    width: 54, height: 54, borderRadius: 27, 
    borderWidth: 1, borderColor: '#ccc', 
    justifyContent: 'center', alignItems: 'center' 
  },
  thumbWrapperActive: { 
    width: 54, height: 54, borderRadius: 27, 
    borderWidth: 1, borderColor: NAVY, 
    justifyContent: 'center', alignItems: 'center' 
  },
  thumb: { width: '70%', height: '70%' },

  // CENTER COLUMN: IMAGE EMBLEM
  imageContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  imageCircle: { 
    width: 380, height: 380, borderRadius: 190, 
    backgroundColor: BEIGE, 
    justifyContent: "center", alignItems: "center" 
  },
  imageCircleMobile: { width: 280, height: 280, borderRadius: 140 },
  mainImage: { width: '60%', height: '70%' },

  // RIGHT COLUMN: PRODUCT DETAILS
  details: { flex: 1.2, paddingLeft: 60 }, // Increased padding from center
  detailsSectionMobile: { paddingLeft: 0, marginTop: 30, width: '100%' },
  
  title: { 
    fontSize: 42, // Bigger and bolder title
    fontWeight: "900", 
    color: "#000", 
    marginBottom: 8,
    letterSpacing: -0.5
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stars: { color: '#D4D4D4', fontSize: 16 },
  ratingLabel: { color: '#666', fontSize: 13 },
  
  desc: { 
    fontSize: 15, 
    color: '#333', 
    lineHeight: 22, 
    marginBottom: 25,
    maxWidth: 450 // Prevents long lines for better readability
  },
  
  priceLabel: { fontSize: 18, color: '#000', marginBottom: 15 },
  priceValue: { fontWeight: "900", fontSize: 24 }, // Bolder price

  optionsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  optionBtn: { 
    paddingVertical: 10, paddingHorizontal: 18, 
    borderRadius: 8, borderWidth: 1, borderColor: '#D1D1D1',
    backgroundColor: '#fff'
  },
  optionActive: { borderColor: NAVY, backgroundColor: '#F0F4FF' },
  optionBtnText: { fontSize: 12, color: '#444', fontWeight: '700' },
  optionActiveText: { color: NAVY },

  stock: { color: "#2E7D32", fontWeight: "800", marginBottom: 20, fontSize: 15 },
  
  actionRow: { flexDirection: "row", gap: 12 },
  orderBtn: { 
    backgroundColor: NAVY, 
    paddingVertical: 15, paddingHorizontal: 45, 
    borderRadius: 8 
  },
  orderText: { color: "#fff", fontWeight: "900", fontSize: 14, letterSpacing: 0.5 },
  shareBtn: { 
    backgroundColor: "#2B66C3", width: 50, height: 50, 
    borderRadius: 8, alignItems: "center", justifyContent: "center" 
  },

  // TABS
  tabsContainer: { width: '100%', alignItems: 'center', marginVertical: 50 },
  tabsWrap: { 
    flexDirection: "row", backgroundColor: BEIGE, 
    padding: 6, borderRadius: 14 
  },
  tab: { paddingVertical: 14, paddingHorizontal: 30, borderRadius: 12 },
  tabActive: { backgroundColor: NAVY },
  tabText: { fontWeight: "900", fontSize: 13, color: '#000' },
  tabTextActive: { color: "#fff" },

  // CONTENT CARD
  contentCard: { 
    width: '90%', maxWidth: 1100, 
    padding: 45, borderRadius: 25, 
    borderWidth: 1, borderColor: LIGHT_BORDER, 
    backgroundColor: "#fff" 
  },
  contentHeading: { 
    fontSize: 22, // Bigger and bolder card heading
    fontWeight: '900', 
    marginBottom: 25,
    color: '#000'
  },
  bulletRow: { flexDirection: 'row', marginBottom: 12 },
  bulletDot: { width: 25, fontSize: 18, fontWeight: '900' },
  bulletText: { flex: 1, fontSize: 16, lineHeight: 26, color: '#333' },
});