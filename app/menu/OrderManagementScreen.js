import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

// 1. Import your Auth hooks and Protection component
import { useAuth } from "../../context/AuthContext";
import LogoLoader from "../components/LogoLoader";
import ProtectedRoute from "../components/ProtectedRoute";

// ========== Import SootheHeader ==========
import SootheHeader from "../components/SootheHeader";

function OrderManagementContent() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  // 2. Access the real logged-in user
  const { user } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [productImages, setProductImages] = useState({});

  // Helper function to format date to DD-MM-YYYY
  const formatDate = (dateString) => {
    if (!dateString || dateString === "N/A") return "N/A";
    const cleanDate = dateString.split(" ")[0];
    const parts = cleanDate.split("-");
    if (parts.length === 3) {
      if (parts[0].length === 4) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      return cleanDate;
    }
    return cleanDate;
  };

  const fetchData = useCallback(async () => {
    const customerId = user?.customer_id;
    if (!customerId || customerId === "undefined") return;

    try {
      setLoading(true);
      const [orderRes, productRes] = await Promise.all([
        fetch(
          "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/order.orders",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customer_id: String(customerId) }),
          },
        ),
        fetch(
          "https://sootheorganics.in/index.php?route=extension/mstore/product&category=&currency=INR&lang=gr",
        ),
      ]);

      const orderText = await orderRes.text();
      const productJson = await productRes.json();

      const imageMap = {};
      if (productJson.success == 1 && productJson.data) {
        productJson.data.forEach((prod) => {
          imageMap[prod.name.toLowerCase().trim()] = prod.image;
        });
        setProductImages(imageMap);
      }

      const jsonStart = orderText.indexOf("{");
      if (jsonStart !== -1) {
        const result = JSON.parse(orderText.substring(jsonStart));
        if (result.success == 1) {
          const list = result.data?.orders || result.data || [];
          setItems(Array.isArray(list) ? list : []);
        }
      }
    } catch (e) {
      console.error("Fetch Error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchData();
  }, [fetchData, user]);

  return (
    <View style={{ flex: 1 }}>
      <LogoLoader visible={loading && !refreshing} message="loading..." />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchData();
            }}
          />
        }
      >
        <SootheHeader />

        <View style={[styles.wrapper, { padding: isDesktop ? 40 : 15 }]}>
          <Text
            style={[
              styles.pageTitle,
              { textAlign: isDesktop ? "left" : "center" },
            ]}
          >
            Order Management
          </Text>

          {items.length === 0 && !loading ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>No orders found.</Text>
            </View>
          ) : (
            items.map((item, orderIdx) => {
              const statusRaw = (
                item.order_status?.trim() ||
                item.status?.trim() ||
                "Pause"
              ).toLowerCase();

              let statusColor = "#338300";
              let statusBg = "#CBFFAB";

              if (statusRaw === "cancelled") {
                statusColor = "#E91010";
                statusBg = "#FFEAEA";
              } else if (statusRaw === "pending") {
                statusColor = "#edbe94";
                statusBg = "#ffefe0";
              } else if (statusRaw === "pause") {
                statusColor = "#666";
                statusBg = "#f0f0f0";
              }

              const displayDate = formatDate(item.date_added || "N/A");
              const lineItems = item.line_items || [];

              return (
                <View
                  key={item.order_id || orderIdx}
                  style={styles.cardContainer}
                >
                  <View
                    style={[
                      styles.card,
                      { flexDirection: isDesktop ? "row" : "column" },
                    ]}
                  >
                    {/* LEFT: DATE SECTION */}
                    <View
                      style={[
                        styles.colDate,
                        {
                          width: isDesktop ? 130 : "100%",
                          borderBottomWidth: isDesktop ? 0 : 1,
                        },
                      ]}
                    >
                      <Text style={styles.dateText}>{displayDate}</Text>
                    </View>

                    {/* MIDDLE: ORDER INFO SECTION */}
                    <View
                      style={[
                        styles.colInfo,
                        {
                          width: isDesktop ? 240 : "100%",
                          borderLeftWidth: isDesktop ? 1 : 0,
                          paddingHorizontal: isDesktop ? 20 : 0,
                          marginVertical: isDesktop ? 0 : 15,
                          borderBottomWidth: isDesktop ? 0 : 1,
                          paddingBottom: isDesktop ? 0 : 15,
                        },
                      ]}
                    >
                      <Text style={styles.label}>
                        Order No. :{" "}
                        <Text style={styles.bold}>{item.order_id}</Text>
                      </Text>
                      <Text style={styles.label}>
                        Total:{" "}
                        <Text style={styles.bold}>{item.total || "0.00"}</Text>
                      </Text>
                      <View style={styles.statusRow}>
                        <Text style={styles.label}>Status:</Text>
                        <View
                          style={[
                            styles.statusBadge,
                            { backgroundColor: statusBg },
                          ]}
                        >
                          <Text
                            style={[styles.statusText, { color: statusColor }]}
                          >
                            {statusRaw.charAt(0).toUpperCase() +
                              statusRaw.slice(1)}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* RIGHT: PRODUCTS LIST SECTION */}
                    <View
                      style={[
                        styles.colProductList,
                        { borderLeftWidth: isDesktop ? 1 : 0 },
                      ]}
                    >
                      {lineItems.map((lineItem, lineIdx) => {
                        const productData = lineItem.product_data || {};
                        const subData = productData.subscription || null;

                        // 1. Check if it is a wallet
                        const isWallet =
                          (!subData || Object.keys(subData).length === 0) &&
                          (lineItem.name?.toLowerCase().includes("wallet") ||
                            !lineItem.name);

                        const isSubscription =
                          subData && Object.keys(subData).length > 0;
                        const productName = isWallet
                          ? "Wallet"
                          : lineItem.name || "Product";

                        // 2. Image Logic (Wallet uses local path)
                        let imageUri;
                        if (isWallet) {
                          imageUri = require("../../assets/images/logo.png");
                        } else if (!isSubscription && productData.image) {
                          imageUri = { uri: productData.image };
                        } else {
                          imageUri = {
                            uri:
                              productImages[productName.toLowerCase().trim()] ||
                              "https://via.placeholder.com/150",
                          };
                        }

                        const itemPrice = parseFloat(lineItem.price || "0.00");
                        let itemQty = lineItem.quantity || "1";

                        // 3. Conditional Sub-Text Display
                        let subDisplayText = "1"; // Default for Wallet
                        let startDisplayDate = "";

                        if (!isWallet) {
                          if (isSubscription) {
                            const subTypeRaw =
                              subData?.subscription_type || "Daily";
                            const subType =
                              subTypeRaw.charAt(0).toUpperCase() +
                              subTypeRaw.slice(1).toLowerCase();
                            const subValue = subData?.subscription_value || "1";
                            const isSpecialType =
                              subTypeRaw.toLowerCase() === "alternate" ||
                              subTypeRaw.toLowerCase() === "varying";

                            subDisplayText = isSpecialType
                              ? `${itemPrice.toFixed(2)} × 1 | Day 2 - ${itemPrice.toFixed(2)} × 0`
                              : `${itemPrice.toFixed(2)} × ${subValue} | ${subType}`;

                            startDisplayDate = formatDate(subData.start_date);
                          } else {
                            subDisplayText = itemQty; // General Product shows Qty
                          }
                        }

                        const calculatedTotal = (
                          itemPrice * parseFloat(itemQty)
                        ).toFixed(2);

                        return (
                          <View
                            key={lineIdx}
                            style={[
                              styles.productRow,
                              lineIdx !== lineItems.length - 1 &&
                                styles.productBorder,
                            ]}
                          >
                            <View style={styles.imageBox}>
                              <Image
                                source={imageUri}
                                resizeMode="contain"
                                style={styles.image}
                              />
                            </View>

                            <View style={styles.productInfo}>
                              <Text style={styles.productNameText}>
                                {productName}
                              </Text>

                              {/* Display "1" for wallet, else sub/qty info */}
                              <Text style={styles.subText}>
                                {subDisplayText}
                              </Text>

                              {isSubscription && !isWallet && (
                                <Text style={styles.subText}>
                                  Start Date: {startDisplayDate}
                                </Text>
                              )}

                              <View style={styles.footerRow}>
                                <Text style={styles.label}>
                                  Total Qty:{" "}
                                  <Text style={styles.bold}>{itemQty}</Text>
                                </Text>
                                <Text style={styles.label}>
                                  Total:{" "}
                                  <Text style={styles.bold}>
                                    {calculatedTotal}
                                  </Text>
                                </Text>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fdfdfd" },
  scrollContent: { flexGrow: 1 },
  wrapper: { maxWidth: 1150, alignSelf: "center", width: "95%" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  pageTitle: {
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 40,
    marginTop: 20,
    color: "#000",
  },
  cardContainer: { marginBottom: 25 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#c8c8c8",
    padding: 24,
  },
  colDate: { borderColor: "#c8c8c8", paddingBottom: 12 },
  colInfo: { borderColor: "#c8c8c8" },
  colProductList: {
    flex: 1,
    borderColor: "#c8c8c8",
    paddingLeft: Platform.OS === "web" ? 20 : 0,
  },
  productRow: { flexDirection: "row", paddingVertical: 15, paddingLeft: 15 },
  productBorder: { borderBottomWidth: 1, borderBottomColor: "#a5a5a5" },
  dateText: { color: "#888", fontSize: 18, fontWeight: "500" },
  label: { fontSize: 18, color: "#444", marginBottom: 6 },
  bold: { fontWeight: "600", color: "#000000" },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    display: "flex",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  statusText: { fontSize: 16, fontWeight: "700" },
  imageBox: {
    width: 105,
    height: 105,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#c8c8c8",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  image: { width: "85%", height: "85%" },
  productInfo: { flex: 1 },
  productNameText: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 4,
    color: "#3f3f3f",
  },
  subText: { fontSize: 16, color: "#666", marginBottom: 4 },
  footerRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f9f9f9",
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    marginTop: 50,
  },
});

export default function OrderManagement() {
  return (
    <ProtectedRoute>
      <OrderManagementContent />
    </ProtectedRoute>
  );
}
