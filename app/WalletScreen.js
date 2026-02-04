import { useRouter } from "expo-router";
import { ChevronDown, ChevronLeft, ChevronUp } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import LogoLoader from "./components/LogoLoader";
import SootheHeader from "./components/SootheHeader";

const BASE_URL =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet.getWalletHistory";

export default function WalletScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const isMobile = width < 768;

  const [view, setView] = useState("balance");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [expandedId, setExpandedId] = useState(null);

  /* ================= AUTH PROTECTION ================= */
  useEffect(() => {
    if (!user) {
      // The timeout ensures the Root Layout has time to mount before we navigate
      const timeout = setTimeout(() => {
        router.replace("/signin");
      }, 0);
      return () => clearTimeout(timeout);
    }
  }, [user]);

  // Prevent rendering content while redirecting
  if (!user) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#0a1f44" />
      </View>
    );
  }

  const fetchHistory = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const customerId = user?.customer_id;
      const url = `${BASE_URL}&customer_id=${customerId}&page=${pageNumber}&limit=50`;
      const response = await fetch(url);
      const json = await response.json();

      if (json.success) {
        setHistory(json.data);
        setPagination(json.pagination);
        setView("history");
      }
    } catch (error) {
      console.error("History fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderPagination = () => {
    const pages = [];
    for (let i = 1; i <= Math.min(pagination.pages, 11); i++) {
      pages.push(
        <TouchableOpacity
          key={i}
          style={[
            styles.pageCircle,
            pagination.page === i && styles.activePageCircle,
          ]}
          onPress={() => fetchHistory(i)}
        >
          <Text
            style={[
              styles.pageText,
              pagination.page === i && styles.activePageText,
            ]}
          >
            {i}
          </Text>
        </TouchableOpacity>,
      );
    }
    return <View style={styles.paginationRow}>{pages}</View>;
  };

  const renderHistoryItem = ({ item }) => {
    const isExpanded = expandedId === item.wallet_id;
    const isDebit = item.type === "D";

    return (
      <View style={styles.historyItemBlock}>
        <View style={styles.historyMainContent}>
          <View style={styles.historyInfoCol}>
            <Text style={styles.orderTitle}>{item.description}</Text>
            <Text style={styles.orderDate}>
              Date : {item.date.split(" ")[0]}
            </Text>

            <TouchableOpacity
              style={styles.productInfoToggle}
              onPress={() => setExpandedId(isExpanded ? null : item.wallet_id)}
            >
              <Text style={styles.productInfoText}>PRODUCTS INFO</Text>
              {isExpanded ? (
                <ChevronUp size={14} color="#002157" />
              ) : (
                <ChevronDown size={14} color="#002157" />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.amountCol}>
            <Text
              style={[
                styles.amountText,
                { color: isDebit ? "#ff0000" : "#2e7d32" },
              ]}
            >
              {isDebit ? "-" : "+"} {item.amount}
            </Text>
          </View>
        </View>

        {isExpanded &&
          item.line_items[0]?.map((prod, idx) => (
            <View key={idx} style={styles.expandedGrayBox}>
              <View style={styles.prodImageWrapper}>
                <Image
                  source={{ uri: prod.image }}
                  style={styles.prodImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.prodTextContent}>
                <Text style={styles.prodName}>
                  {prod.name} ({prod.option_name})
                </Text>
                <Text style={styles.prodStats}>
                  Qty: {prod.quantity} | Price: {prod.price}
                </Text>
              </View>
            </View>
          ))}

        <View style={styles.bottomDivider} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LogoLoader visible={loading} message="Loading..." />
      <SootheHeader />

      <View style={[styles.mainWrapper, loading && { opacity: 0.3 }]}>
        {view === "balance" ? (
          <View style={styles.desktopContainer}>
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceTitle}>Wallet Balance</Text>
              <TouchableOpacity
                style={styles.navyBtn}
                onPress={() => fetchHistory(1)}
              >
                <Text style={styles.navyBtnText}>TRANSACTION HISTORY</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.balanceBody}>
              <Text style={styles.walletValueText}>Wallet 0.00</Text>
              <TouchableOpacity style={styles.navyBtn}>
                <Text style={styles.navyBtnText}>ADD BALANCE</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.desktopContainer}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setView("balance")}
            >
              <ChevronLeft color="#000" size={28} />
              <Text style={styles.backButtonText}>Transaction History</Text>
            </TouchableOpacity>

            <FlatList
              data={history}
              renderItem={renderHistoryItem}
              keyExtractor={(item) => item.wallet_id.toString()}
              ListFooterComponent={renderPagination}
              contentContainerStyle={styles.listPadding}
              showsVerticalScrollIndicator={false}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  centerLoader: { flex: 1, justifyContent: "center", alignItems: "center" },
  mainWrapper: { flex: 1, width: "100%" },
  desktopContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 1400,
    alignSelf: "center",
    paddingHorizontal: "4%",
    paddingTop: 80,
  },

  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 50,
  },
  balanceTitle: { fontSize: 32, fontWeight: "700", color: "#000" },
  balanceBody: { alignItems: "flex-start" },
  walletValueText: { fontSize: 24, color: "#444", marginBottom: 25 },
  navyBtn: {
    backgroundColor: "#0a1f44",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 4,
  },
  navyBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 50,
    marginLeft: -10,
  },
  backButtonText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    marginLeft: 10,
  },
  listPadding: { paddingBottom: 60 },

  historyItemBlock: { width: "100%", marginBottom: 10 },
  historyMainContent: { flexDirection: "row", justifyContent: "space-between" },
  historyInfoCol: { flex: 1 },
  amountCol: { alignItems: "flex-end" },

  orderTitle: { fontSize: 18, fontWeight: "700", color: "#000" },
  orderDate: { fontSize: 15, color: "#555", marginTop: 5 },
  amountText: { fontSize: 18, fontWeight: "800" },

  productInfoToggle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#002157",
    alignSelf: "flex-start",
  },
  productInfoText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#002157",
    marginRight: 5,
  },

  expandedGrayBox: {
    flexDirection: "row",
    marginTop: 20,
    backgroundColor: "#F7F7F7",
    padding: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  prodImageWrapper: {
    backgroundColor: "#fff",
    padding: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  prodImage: { width: 45, height: 70 },
  prodTextContent: { marginLeft: 25 },
  prodName: { fontSize: 17, fontWeight: "700", color: "#000" },
  prodStats: { fontSize: 15, color: "#444", marginTop: 6 },

  bottomDivider: { height: 1, backgroundColor: "#E0E0E0", marginTop: 20 },

  paginationRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 60,
    marginBottom: 40,
    gap: 15,
  },
  pageCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E7E4D3",
    justifyContent: "center",
    alignItems: "center",
  },
  activePageCircle: { backgroundColor: "#D9D6C1" },
  pageText: { fontSize: 18, color: "#333" },
  activePageText: { fontWeight: "800", color: "#002157" },
});
