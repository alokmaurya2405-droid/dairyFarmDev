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

  const BALANCE_URL = "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet";

export default function WalletScreen({ navigation }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  
  // Define responsive breakpoints
  const isVerySmall = width <= 360;  // iPhone SE, small Android phones
  const isSmall = width <= 480;      // Small phones
  const isMedium = width <= 768;     // Tablets in portrait
  const isLarge = width > 768;       // Tablets in landscape, desktops
  
  const isMobile = width < 768;
  const {  isLoading: authLoading } = useAuth();
  const [view, setView] = useState("balance");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [expandedId, setExpandedId] = useState(null);
  const [balance, setBalance] = useState("0.00"); // State for wallet balance
  /* ================= AUTH PROTECTION ================= */
  useEffect(() => {
    // 2. ONLY redirect if auth has finished loading AND there is no user
    if (!authLoading && !user) {
      const timeout = setTimeout(() => {
        router.replace("/signin");
      }, 0);
      return () => clearTimeout(timeout);
    }
    
    // 3. Fetch data only if we are sure the user exists
    if (!authLoading && user) {
      fetchWalletBalance();
    }
  }, [user, authLoading]); // 4. Add authLoading to the dependency array

if (authLoading) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#0a1f44" />
      </View>
    );
  }
/* ================= walllet Balance  ================= */


  const fetchWalletBalance = async () => {
    try {
      const customerId = user?.customer_id;
      const response = await fetch(`${BALANCE_URL}&customer_id=${customerId}`);
      const json = await response.json();

      if (json.success && json.data) {
        // Ensure we format the number to 2 decimal places
        const amount = parseFloat(json.data.balance || 0).toFixed(2);
        setBalance(amount);
      }
    } catch (error) {
      console.error("Balance fetch error:", error);
    }
  };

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
    const totalPages = pagination.pages;
    const maxVisiblePages = isVerySmall ? 5 : isSmall ? 7 : isMedium ? 9 : 11;
    
    for (let i = 1; i <= Math.min(totalPages, maxVisiblePages); i++) {
      pages.push(
        <TouchableOpacity
          key={i}
          style={[
            styles.pageCircle,
            pagination.page === i && styles.activePageCircle,
            isVerySmall && styles.pageCircleVerySmall,
            isSmall && styles.pageCircleSmall,
          ]}
          onPress={() => fetchHistory(i)}
        >
          <Text
            style={[
              styles.pageText,
              pagination.page === i && styles.activePageText,
              isVerySmall && styles.pageTextVerySmall,
              isSmall && styles.pageTextSmall,
            ]}
          >
            {i}
          </Text>
        </TouchableOpacity>,
      );
    }
    return <View style={[styles.paginationRow, isVerySmall && { gap: 8 }]}>{pages}</View>;
  };

  const renderHistoryItem = ({ item }) => {
    const isExpanded = expandedId === item.wallet_id;
    const isDebit = item.type === "D";

    return (
      <View style={[
        styles.historyItemBlock,
        isVerySmall && styles.historyItemBlockVerySmall,
        isSmall && styles.historyItemBlockSmall,
      ]}>
        <View style={[
          styles.historyMainContent,
          isVerySmall && styles.historyMainContentVerySmall,
        ]}>
          <View style={styles.historyInfoCol}>
            <Text style={[
              styles.orderTitle,
              isVerySmall && styles.orderTitleVerySmall,
              isSmall && styles.orderTitleSmall,
            ]}>
              {item.description}
            </Text>
            <Text style={[
              styles.orderDate,
              isVerySmall && styles.orderDateVerySmall,
              isSmall && styles.orderDateSmall,
            ]}>
              Date : {item.date.split(" ")[0]}
            </Text>

            <TouchableOpacity
              style={[
                styles.productInfoToggle,
                isVerySmall && styles.productInfoToggleVerySmall,
              ]}
              onPress={() => setExpandedId(isExpanded ? null : item.wallet_id)}
            >
              <Text style={[
                styles.productInfoText,
                isVerySmall && styles.productInfoTextVerySmall,
                isSmall && styles.productInfoTextSmall,
              ]}>
                PRODUCTS INFO
              </Text>
              {isExpanded ? (
                <ChevronUp size={isVerySmall ? 12 : 14} color="#002157" />
              ) : (
                <ChevronDown size={isVerySmall ? 12 : 14} color="#002157" />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.amountCol}>
            <Text
              style={[
                styles.amountText,
                isVerySmall && styles.amountTextVerySmall,
                isSmall && styles.amountTextSmall,
                { color: isDebit ? "#ff0000" : "#2e7d32" },
              ]}
            >
              {isDebit ? "-" : "+"} {item.amount}
            </Text>
          </View>
        </View>

        {isExpanded &&
          item.line_items[0]?.map((prod, idx) => (
            <View key={idx} style={[
              styles.expandedGrayBox,
              isVerySmall && styles.expandedGrayBoxVerySmall,
              isSmall && styles.expandedGrayBoxSmall,
            ]}>
              <View style={[
                styles.prodImageWrapper,
                isVerySmall && styles.prodImageWrapperVerySmall,
              ]}>
                <Image
                  source={{ uri: prod.image }}
                  style={[
                    styles.prodImage,
                    isVerySmall && styles.prodImageVerySmall,
                    isSmall && styles.prodImageSmall,
                  ]}
                  resizeMode="contain"
                />
              </View>
              <View style={[
                styles.prodTextContent,
                isVerySmall && styles.prodTextContentVerySmall,
              ]}>
                <Text style={[
                  styles.prodName,
                  isVerySmall && styles.prodNameVerySmall,
                  isSmall && styles.prodNameSmall,
                ]}>
                  {prod.name} ({prod.option_name})
                </Text>
                <Text style={[
                  styles.prodStats,
                  isVerySmall && styles.prodStatsVerySmall,
                  isSmall && styles.prodStatsSmall,
                ]}>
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
          <View style={[
            styles.desktopContainer,
            isVerySmall && styles.desktopContainerVerySmall,
            isSmall && styles.desktopContainerSmall,
            isMedium && styles.desktopContainerMedium,
          ]}>
            <View style={[
              styles.balanceHeader,
              isVerySmall && styles.balanceHeaderVerySmall,
              isSmall && styles.balanceHeaderSmall,
              isMedium && styles.balanceHeaderMedium,
            ]}>
              <Text style={[
                styles.balanceTitle,
                isVerySmall && styles.balanceTitleVerySmall,
                isSmall && styles.balanceTitleSmall,
                isMedium && styles.balanceTitleMedium,
              ]}>
               Wallet {balance}
              </Text>
              <TouchableOpacity
                style={[
                  styles.navyBtn,
                  isVerySmall && styles.navyBtnVerySmall,
                  isSmall && styles.navyBtnSmall,
                  isMedium && styles.navyBtnMedium,
                ]}
                onPress={() => fetchHistory(1)}
              >
                <Text style={[
                  styles.navyBtnText,
                  isVerySmall && styles.navyBtnTextVerySmall,
                  isSmall && styles.navyBtnTextSmall,
                  isMedium && styles.navyBtnTextMedium,
                ]}>
                  TRANSACTION HISTORY
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[
              styles.balanceBody,
              isVerySmall && styles.balanceBodyVerySmall,
              isSmall && styles.balanceBodySmall,
            ]}>
              <Text style={[
                styles.walletValueText,
                isVerySmall && styles.walletValueTextVerySmall,
                isSmall && styles.walletValueTextSmall,
                isMedium && styles.walletValueTextMedium,
              ]}>
                Wallet 0.00
              </Text>
              <TouchableOpacity 
                style={[
                  styles.navyBtn1,
                  isVerySmall && styles.navyBtn1VerySmall,
                  isSmall && styles.navyBtn1Small,
                  isMedium && styles.navyBtn1Medium,
                ]} 
onPress={() => router.push('/screens/AddWalletBalance')}
              >
                <Text style={[
                  styles.navyBtnText,
                  isVerySmall && styles.navyBtnTextVerySmall,
                  isSmall && styles.navyBtnTextSmall,
                  isMedium && styles.navyBtnTextMedium,
                ]}>
                  ADD BALANCE
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[
            styles.desktopContainer,
            isVerySmall && styles.desktopContainerVerySmall,
            isSmall && styles.desktopContainerSmall,
            isMedium && styles.desktopContainerMedium,
          ]}>
            <TouchableOpacity
              style={[
                styles.backButton,
                isVerySmall && styles.backButtonVerySmall,
                isSmall && styles.backButtonSmall,
                isMedium && styles.backButtonMedium,
              ]}
              onPress={() => setView("balance")}
            >
              <ChevronLeft 
                color="#000" 
                size={isVerySmall ? 20 : isSmall ? 24 : 28} 
              />
              <Text style={[
                styles.backButtonText,
                isVerySmall && styles.backButtonTextVerySmall,
                isSmall && styles.backButtonTextSmall,
                isMedium && styles.backButtonTextMedium,
              ]}>
                Transaction History
              </Text>
            </TouchableOpacity>

            <FlatList
              data={history}
              renderItem={renderHistoryItem}
              keyExtractor={(item) => item.wallet_id.toString()}
              ListFooterComponent={renderPagination}
              contentContainerStyle={[
                styles.listPadding,
                isVerySmall && styles.listPaddingVerySmall,
                isSmall && styles.listPaddingSmall,
              ]}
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
    paddingTop: 140,
  },
  desktopContainerVerySmall: {
    paddingHorizontal: 15,
    paddingTop: 100,
  },
  desktopContainerSmall: {
    paddingHorizontal: 20,
    paddingTop: 120,
  },
  desktopContainerMedium: {
    paddingHorizontal: "6%",
    paddingTop: 130,
  },

  balanceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 50,
  },
  balanceHeaderVerySmall: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 20,
    marginBottom: 30,
  },
  balanceHeaderSmall: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 15,
    marginBottom: 40,
  },
  balanceHeaderMedium: {
    marginBottom: 45,
  },

  balanceTitle: { fontSize: 25, fontWeight: "700", color: "#000" },
  balanceTitleVerySmall: { fontSize: 22 },
  balanceTitleSmall: { fontSize: 23 },
  balanceTitleMedium: { fontSize: 24 },
  
  balanceBody: { alignItems: "flex-start" },
  balanceBodyVerySmall: { alignItems: "flex-start", width: "100%" },
  balanceBodySmall: { alignItems: "flex-start" },
  
  walletValueText: { fontSize: 20, color: "#3F414D", marginBottom: 25 },
  walletValueTextVerySmall: { fontSize: 18, marginBottom: 20 },
  walletValueTextSmall: { fontSize: 19, marginBottom: 22 },
  walletValueTextMedium: { fontSize: 19.5, marginBottom: 23 },
  
  navyBtn: {
    backgroundColor: "#0a1f44",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 6,
    height: 36,
    width: 200,
  },
  navyBtnVerySmall: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    height: 32,
    width: 180,
    alignSelf: "flex-start",
  },
  navyBtnSmall: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    height: 34,
    width: 190,
  },
  navyBtnMedium: {
    width: 195,
  },
  
  navyBtn1: {
    backgroundColor: "#0a1f44",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 6,
    height: 36,
    width: 140,
  },
  navyBtn1VerySmall: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    height: 32,
    width: 130,
  },
  navyBtn1Small: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    height: 34,
    width: 135,
  },
  navyBtn1Medium: {
    width: 138,
  },
  
  navyBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "400",
    letterSpacing: 0.8,
  },
  navyBtnTextVerySmall: {
    fontSize: 10,
    letterSpacing: 0.5,
  },
  navyBtnTextSmall: {
    fontSize: 11,
    letterSpacing: 0.6,
  },
  navyBtnTextMedium: {
    fontSize: 11.5,
    letterSpacing: 0.7,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 50,
    marginLeft: -10,
  },
  backButtonVerySmall: {
    marginBottom: 30,
    marginLeft: -5,
  },
  backButtonSmall: {
    marginBottom: 40,
    marginLeft: -8,
  },
  backButtonMedium: {
    marginBottom: 45,
  },
  
  backButtonText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    marginLeft: 10,
  },
  backButtonTextVerySmall: {
    fontSize: 20,
    marginLeft: 8,
  },
  backButtonTextSmall: {
    fontSize: 24,
    marginLeft: 9,
  },
  backButtonTextMedium: {
    fontSize: 26,
  },
  
  listPadding: { paddingBottom: 60 },
  listPaddingVerySmall: { paddingBottom: 40 },
  listPaddingSmall: { paddingBottom: 50 },

  historyItemBlock: { width: "100%", marginBottom: 10 },
  historyItemBlockVerySmall: { marginBottom: 8 },
  historyItemBlockSmall: { marginBottom: 9 },
  
  historyMainContent: { flexDirection: "row", justifyContent: "space-between" },
  historyMainContentVerySmall: { 
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 15,
  },
  
  historyInfoCol: { flex: 1 },
  amountCol: { alignItems: "flex-end" },

  orderTitle: { fontSize: 18, fontWeight: "700", color: "#000" },
  orderTitleVerySmall: { fontSize: 16 },
  orderTitleSmall: { fontSize: 17 },
  
  orderDate: { fontSize: 15, color: "#555", marginTop: 5 },
  orderDateVerySmall: { fontSize: 13, marginTop: 3 },
  orderDateSmall: { fontSize: 14, marginTop: 4 },
  
  amountText: { fontSize: 18, fontWeight: "800" },
  amountTextVerySmall: { fontSize: 16, marginTop: 5 },
  amountTextSmall: { fontSize: 17 },
  
  productInfoToggle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#002157",
    alignSelf: "flex-start",
  },
  productInfoToggleVerySmall: {
    marginTop: 10,
  },
  
  productInfoText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#002157",
    marginRight: 5,
  },
  productInfoTextVerySmall: {
    fontSize: 12,
  },
  productInfoTextSmall: {
    fontSize: 13,
  },

  expandedGrayBox: {
    flexDirection: "row",
    marginTop: 20,
    backgroundColor: "#F7F7F7",
    padding: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  expandedGrayBoxVerySmall: {
    marginTop: 15,
    padding: 15,
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 15,
  },
  expandedGrayBoxSmall: {
    padding: 18,
  },
  
  prodImageWrapper: {
    backgroundColor: "#fff",
    padding: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  prodImageWrapperVerySmall: {
    alignSelf: "center",
  },
  
  prodImage: { width: 45, height: 70 },
  prodImageVerySmall: { width: 40, height: 60 },
  prodImageSmall: { width: 42, height: 65 },
  
  prodTextContent: { marginLeft: 25 },
  prodTextContentVerySmall: { marginLeft: 0, width: "100%" },
  
  prodName: { fontSize: 17, fontWeight: "700", color: "#000" },
  prodNameVerySmall: { fontSize: 15 },
  prodNameSmall: { fontSize: 16 },
  
  prodStats: { fontSize: 15, color: "#444", marginTop: 6 },
  prodStatsVerySmall: { fontSize: 13, marginTop: 4 },
  prodStatsSmall: { fontSize: 14, marginTop: 5 },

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
  pageCircleVerySmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  pageCircleSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  
  activePageCircle: { backgroundColor: "#D9D6C1" },
  
  pageText: { fontSize: 18, color: "#333" },
  pageTextVerySmall: { fontSize: 14 },
  pageTextSmall: { fontSize: 16 },
  
  activePageText: { fontWeight: "800", color: "#002157" },
});