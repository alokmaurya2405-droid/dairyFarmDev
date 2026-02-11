import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import LogoLoader from "../components/LogoLoader"; // Ensure the path matches your file structure
import SootheHeader from "../components/SootheHeader";

/* ================= API ================= */
const BASE_API =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

const fetchProducts = async () => {
  const res = await fetch(`${BASE_API}/product&category=&currency=INR&lang=gr`);
  return res.json();
};

// ✅ ADDED: Define the missing helper function
const getResponsiveStyles = (width) => {
  if (width < 380) {
    return { fontSize: 13, priceSize: 15, padding: 8, rowHeight: 45 };
  } else if (width < 768) {
    return { fontSize: 14, priceSize: 16, padding: 12, rowHeight: 50 };
  } else {
    return { fontSize: 16, priceSize: 18, padding: 15, rowHeight: 55 };
  }
};

/* ================= SCREEN ================= */
export default function WebProductsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  // ✅ RESPONSIVE BREAKPOINTS (ADDED)
  const isMobile = width < 768;
  const isMedium = width >= 768 && width < 1024;
  const isLarge = width >= 1024;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);

  // ✅ FIXED: Using only defined variables
  const dynamicStyles = getResponsiveStyles(width);

  useEffect(() => {
    fetchProducts()
      .then((response) => {
        if (!response || !Array.isArray(response.data)) {
          setError("Invalid API response");
          setLoading(false);
          return;
        }

        const mapped = response.data.slice(0, 6).map((p) => {
          const options = p.options?.[0]?.product_option_value || [];

          const quantities =
            options.map((opt) => {
              const base = parseFloat(p.actual_price) || 0;
              const delta = parseFloat(opt.price) || 0;
              const finalPrice =
                opt.price_prefix === "+"
                  ? base + delta
                  : opt.price_prefix === "-"
                    ? base - delta
                    : delta;

              return {
                label: opt.name,
                value: opt.product_option_value_id,
                price: `${finalPrice.toFixed(2)}`,
              };
            }) || [];

          return {
            id: p.product_id,
            name: p.name,
            image: p.image,
            rating: parseInt(p.rating) || 0,
            status: p.stock_status || "In Stock",
            quantities:
              quantities.length > 0
                ? quantities
                : [{ label: "1 Unit", value: "default", price: p.price }],
          };
        });

        setProducts(mapped);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const renderHeader = () => (
    <View>
      <SootheHeader />
      <View style={[styles.productsHeader, isMobile && styles.mobileHeader]}>
        <Text style={[styles.productsTitle, isMobile && styles.mobileTitle]}>
          Our Products
        </Text>
        <Text style={styles.productsSubtitle}>
          Our flagship product, fresh milk, is the epitome of wholesome
          goodness. Straight from the udders to your table, it's packed with
          essential nutrients like calcium, protein, and vitamins, making it a
          cornerstone of a healthy diet.
        </Text>
      </View>
    </View>
  );

  if (loading) return <LogoLoader visible={loading} message="loading..." />;

  if (error) return <Text style={styles.error}>{error}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <FlatList
        key={`${isMobile}-${isMedium}-${isLarge}`}
        data={products}
        keyExtractor={(item) => String(item.id)}
        numColumns={isMobile ? 1 : isMedium ? 2 : 3} // ✅ RESPONSIVE COLUMNS
        columnWrapperStyle={!isMobile && styles.row}
        contentContainerStyle={[styles.list, isMobile && styles.mobileList]}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            isMobile={isMobile}
            isMedium={isMedium}
            isLarge={isLarge}
            dynamicStyles={dynamicStyles} // ✅ FIXED: Passing dynamicStyles to Card
            openDropdownId={openDropdownId}
            setOpenDropdownId={setOpenDropdownId}
            onImagePress={() => router.push(`/product/${item.id}`)}
            onAddToCart={(selectedQty) =>
              router.push({
                pathname: "product/subscribe",
                params: {
                  product_id: item.id,
                  name: item.name,
                  image: item.image,
                  price: selectedQty.price,
                  volume: selectedQty.label,
                },
              })
            }
          />
        )}
      />
    </View>
  );
}

/* ================= PRODUCT CARD ================= */
function ProductCard({
  product,
  openDropdownId,
  setOpenDropdownId,
  onImagePress,
  onAddToCart,
  isMobile,
  isMedium,
  isLarge,
  dynamicStyles, // ✅ ADDED: Receiver for props
}) {
  const [selectedQty, setSelectedQty] = useState(product.quantities[0]);
  const isOpen = openDropdownId === product.id;

  const checkStatus = product.status.toLowerCase().trim();
  const canAddToCart =
    checkStatus === "in stock" || checkStatus === "pre-order";

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (i < rating ? "★" : "☆")).join("");

  return (
    <View
      style={[
        styles.card,
        isMobile && styles.mobileCard,
        isMedium && styles.mediumCard,
      ]}
    >
      <TouchableOpacity onPress={onImagePress} activeOpacity={0.8}>
        <View
          style={[styles.imageCircle, isMobile && styles.mobileImageCircle]}
        >
          <Image source={{ uri: product.image }} style={styles.image} />
        </View>
      </TouchableOpacity>

      <Text style={styles.name}>{product.name}</Text>

      <View style={styles.ratingRow}>
        <Text style={styles.stars}>{renderStars(product.rating)}</Text>
        <Text style={styles.ratingCount}>({product.rating})</Text>
      </View>

      <Text
        style={[
          styles.status,
          { color: checkStatus.includes("out") ? "#f44c14" : "#22a048" },
        ]}
      >
        {product.status}
      </Text>

      <View style={styles.qtyPriceMainContainer}>
        <View style={[styles.qtyRow, { height: dynamicStyles.rowHeight }]}>
          {/* Left Side: Custom Dropdown */}
          <View style={styles.dropdownSection}>
            <TouchableOpacity
              style={styles.dropdownHeader}
              onPress={() => setOpenDropdownId(isOpen ? null : product.id)}
            >
              <Text
                style={[
                  styles.dropdownHeaderText,
                  { fontSize: dynamicStyles.fontSize },
                ]}
              >
                {selectedQty.label}
              </Text>
              <Text
                style={[
                  styles.arrowIcon,
                  { fontSize: dynamicStyles.fontSize * 0.7 },
                ]}
              >
                ▼
              </Text>
            </TouchableOpacity>

            {isOpen && (
              <View style={[styles.dropdownListAbsolute, styles.dropdownUp]}>
                {product.quantities.map((q) => (
                  <TouchableOpacity
                    key={q.value}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedQty(q);
                      setOpenDropdownId(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownTextLight,
                        { fontSize: dynamicStyles.fontSize },
                      ]}
                    >
                      {q.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Right Side: Price Box */}
          <View
            style={[
              styles.priceSection,
              { paddingHorizontal: dynamicStyles.padding },
            ]}
          >
            <Text
              style={[styles.priceText, { fontSize: dynamicStyles.priceSize }]}
            >
              ₹{selectedQty.price}
            </Text>
          </View>
        </View>
      </View>
      {canAddToCart ? (
        <TouchableOpacity
          style={styles.button}
          onPress={() => onAddToCart(selectedQty)}
        >
          <Text style={styles.buttonText}>ADD TO CART</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.buttonPlaceholder} />
      )}
    </View>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  productsHeader: {
    width: "100%",
    backgroundColor: "#dad4b7ff",
    paddingVertical: 80,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  mobileHeader: { paddingVertical: 40 },
  productsTitle: {
    fontSize: 40,
    fontWeight: "700",
    color: "#08245c",
    marginBottom: 16,
  },
  mobileTitle: { fontSize: 28 },
  productsSubtitle: {
    maxWidth: 900,
    textAlign: "center",
    fontSize: 18,
    lineHeight: 26,
    color: "#000",
  },
  list: { paddingBottom: 60 },
  mobileList: { paddingBottom: 20 },
  row: {
    justifyContent: "center",
    columnGap: 40,
    marginBottom: 40,
    paddingHorizontal: 20,
  },

  /* CARD */
  card: {
    width: 360,
    height: 540,
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#ffffff",
    marginTop: 20,
    alignSelf: "center",
  },

  mediumCard: {
    width: 320,
  },

  mobileCard: {
    width: "90%",
    height: "auto",
    maxWidth: 400,
    paddingBottom: 30,
  },

  imageCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "#f3f1e2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  mobileImageCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  image: { width: 140, height: 140 },

  name: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    color: "#333",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  stars: { color: "#FFD700", fontSize: 18, letterSpacing: 2 },
  ratingCount: { fontSize: 12, color: "#888", marginLeft: 5 },
  status: { fontSize: 14, marginBottom: 14, fontWeight: "600" },

  qtyPriceMainContainer: {
    marginTop: 10,
    width: "100%",
    maxWidth: 300, // Prevents the pill from becoming too wide on huge screens
    alignItems: "flex-start",
    marginLeft: 50,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D8CFB4",
    borderRadius: 15,
    backgroundColor: "#FFF",
    overflow: "visible",
    width: "auto", // Allow it to shrink to content
    alignSelf: "flex-start",
  },
  dropdownSection: {
    flex: 1, // Takes available space
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    minWidth: 100, // Lowered for 320px screens
    height: "100%",
    zIndex: 10,
  },
  dropdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  dropdownHeaderText: {
    color: "#6D6D6D",
    fontWeight: "400",
  },
  arrowIcon: {
    color: "#6D6D6D",
    marginLeft: 8,
  },
  priceSection: {
    borderLeftWidth: 1,
    borderLeftColor: "#D8CFB4",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  priceText: {
    fontWeight: "700", // Made bolder to match your image reference
    color: "#000",
  },
  dropdownListAbsolute: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#000",
    borderRadius: 8,
    padding: 5,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  dropdownUp: {
    bottom: "110%", // Uses percentage to sit exactly above the row
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 0.5,
    borderBottomColor: "#333",
  },
  dropdownTextLight: {
    color: "#FFF",
  },

  button: {
    backgroundColor: "#08245c",
    paddingHorizontal: 32,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 22,
    width: "85%",
  },
  buttonPlaceholder: { height: 50, marginTop: 22 },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 14,
  },

  error: {
    textAlign: "center",
    marginTop: 100,
    color: "red",
    fontSize: 16,
  },
});
