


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
  ScrollView,
  Platform,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import LogoLoader from "./components/LogoLoader";
import SootheHeader from "./components/SootheHeader";

const BASE_URL =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet.getWalletHistory";

const BALANCE_URL = "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet";

export default function WalletScreen({ navigation }) {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const { user } = useAuth();
  
  // RESPONSIVE BREAKPOINTS
  const isVerySmall = width <= 360;
  const isSmall = width <= 480;
  const isMedium = width <= 768;
  const isTablet = width > 768 && width <= 1024;
  const isDesktop = width > 1024;
  const isLargeDesktop = width > 1280;
  
  // ANDROID SPECIFIC ADJUSTMENTS
  const isAndroid = Platform.OS === 'android';
  const isShortScreen = height < 700;
  const needsAndroidAdjustment = isAndroid && isShortScreen;

  const { isLoading: authLoading } = useAuth();
  const [view, setView] = useState("balance");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [expandedId, setExpandedId] = useState(null);
  const [balance, setBalance] = useState("0.00");

  /* ================= AUTH PROTECTION ================= */
  useEffect(() => {
    if (!authLoading && !user) {
      const timeout = setTimeout(() => {
        router.replace("/signin");
      }, 0);
      return () => clearTimeout(timeout);
    }
    
    if (!authLoading && user) {
      fetchWalletBalance();
    }
  }, [user, authLoading]);

  if (authLoading) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#0a1f44" />
      </View>
    );
  }

  /* ================= WALLET BALANCE ================= */
  const fetchWalletBalance = async () => {
    try {
      const customerId = user?.customer_id;
      const response = await fetch(`${BALANCE_URL}&customer_id=${customerId}`);
      const json = await response.json();

      if (json.success && json.data) {
        const amount = parseFloat(json.data.balance || 0).toFixed(2);
        setBalance(amount);
      }
    } catch (error) {
      console.error("Balance fetch error:", error);
    }
  };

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
            isMedium && styles.pageCircleMedium,
            needsAndroidAdjustment && styles.pageCircleAndroidShort,
          ]}
          onPress={() => fetchHistory(i)}
        >
          <Text
            style={[
              styles.pageText,
              pagination.page === i && styles.activePageText,
              isVerySmall && styles.pageTextVerySmall,
              isSmall && styles.pageTextSmall,
              isMedium && styles.pageTextMedium,
              needsAndroidAdjustment && styles.pageTextAndroidShort,
            ]}
          >
            {i}
          </Text>
        </TouchableOpacity>,
      );
    }
    return (
      <View style={[
        styles.paginationRow,
        isVerySmall && styles.paginationRowVerySmall,
        isSmall && styles.paginationRowSmall,
        isMedium && styles.paginationRowMedium,
        needsAndroidAdjustment && styles.paginationRowAndroidShort,
      ]}>
        {pages}
      </View>
    );
  };

  const renderHistoryItem = ({ item }) => {
    const isExpanded = expandedId === item.wallet_id;
    const isDebit = item.type === "D";

    return (
      <View style={[
        styles.historyItemBlock,
        isVerySmall && styles.historyItemBlockVerySmall,
        isSmall && styles.historyItemBlockSmall,
        isMedium && styles.historyItemBlockMedium,
        needsAndroidAdjustment && styles.historyItemBlockAndroidShort,
      ]}>
        <View style={[
          styles.historyMainContent,
          isVerySmall && styles.historyMainContentVerySmall,
          isSmall && styles.historyMainContentSmall,
          isMedium && styles.historyMainContentMedium,
          needsAndroidAdjustment && styles.historyMainContentAndroidShort,
        ]}>
          <View style={[
            styles.historyInfoCol,
            isVerySmall && styles.historyInfoColVerySmall,
          ]}>
            <Text style={[
              styles.orderTitle,
              isVerySmall && styles.orderTitleVerySmall,
              isSmall && styles.orderTitleSmall,
              isMedium && styles.orderTitleMedium,
              needsAndroidAdjustment && styles.orderTitleAndroidShort,
            ]}>
              {item.description}
            </Text>
            <Text style={[
              styles.orderDate,
              isVerySmall && styles.orderDateVerySmall,
              isSmall && styles.orderDateSmall,
              isMedium && styles.orderDateMedium,
              needsAndroidAdjustment && styles.orderDateAndroidShort,
            ]}>
              Date : {item.date.split(" ")[0]}
            </Text>

            <TouchableOpacity
              style={[
                styles.productInfoToggle,
                isVerySmall && styles.productInfoToggleVerySmall,
                isSmall && styles.productInfoToggleSmall,
                isMedium && styles.productInfoToggleMedium,
                needsAndroidAdjustment && styles.productInfoToggleAndroidShort,
              ]}
              onPress={() => setExpandedId(isExpanded ? null : item.wallet_id)}
            >
              <Text style={[
                styles.productInfoText,
                isVerySmall && styles.productInfoTextVerySmall,
                isSmall && styles.productInfoTextSmall,
                isMedium && styles.productInfoTextMedium,
                needsAndroidAdjustment && styles.productInfoTextAndroidShort,
              ]}>
                PRODUCTS INFO
              </Text>
              {isExpanded ? (
                <ChevronUp size={isVerySmall ? 12 : isSmall ? 14 : isMedium ? 15 : 16} color="#002157" />
              ) : (
                <ChevronDown size={isVerySmall ? 12 : isSmall ? 14 : isMedium ? 15 : 16} color="#002157" />
              )}
            </TouchableOpacity>
          </View>

          <View style={[
            styles.amountCol,
            isVerySmall && styles.amountColVerySmall,
            needsAndroidAdjustment && styles.amountColAndroidShort,
          ]}>
            <Text
              style={[
                styles.amountText,
                isVerySmall && styles.amountTextVerySmall,
                isSmall && styles.amountTextSmall,
                isMedium && styles.amountTextMedium,
                needsAndroidAdjustment && styles.amountTextAndroidShort,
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
              isMedium && styles.expandedGrayBoxMedium,
              needsAndroidAdjustment && styles.expandedGrayBoxAndroidShort,
            ]}>
              <View style={[
                styles.prodImageWrapper,
                isVerySmall && styles.prodImageWrapperVerySmall,
                isSmall && styles.prodImageWrapperSmall,
                needsAndroidAdjustment && styles.prodImageWrapperAndroidShort,
              ]}>
                <Image
                  source={{ uri: prod.image }}
                  style={[
                    styles.prodImage,
                    isVerySmall && styles.prodImageVerySmall,
                    isSmall && styles.prodImageSmall,
                    isMedium && styles.prodImageMedium,
                    needsAndroidAdjustment && styles.prodImageAndroidShort,
                  ]}
                  resizeMode="contain"
                />
              </View>
              <View style={[
                styles.prodTextContent,
                isVerySmall && styles.prodTextContentVerySmall,
                isSmall && styles.prodTextContentSmall,
                needsAndroidAdjustment && styles.prodTextContentAndroidShort,
              ]}>
                <Text style={[
                  styles.prodName,
                  isVerySmall && styles.prodNameVerySmall,
                  isSmall && styles.prodNameSmall,
                  isMedium && styles.prodNameMedium,
                  needsAndroidAdjustment && styles.prodNameAndroidShort,
                ]}>
                  {prod.name} ({prod.option_name})
                </Text>
                <Text style={[
                  styles.prodStats,
                  isVerySmall && styles.prodStatsVerySmall,
                  isSmall && styles.prodStatsSmall,
                  isMedium && styles.prodStatsMedium,
                  needsAndroidAdjustment && styles.prodStatsAndroidShort,
                ]}>
                  Qty: {prod.quantity} | Price: {prod.price}
                </Text>
              </View>
            </View>
          ))}

        <View style={[
          styles.bottomDivider,
          isVerySmall && styles.bottomDividerVerySmall,
          needsAndroidAdjustment && styles.bottomDividerAndroidShort,
        ]} />
      </View>
    );
  };

  return (
    <SafeAreaView style={[
      styles.safeArea,
      needsAndroidAdjustment && styles.safeAreaAndroidShort,
    ]}>
      <LogoLoader visible={loading} message="Loading..." />
      
      {/* Scrollable header and content */}
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContainer,
          isVerySmall && styles.scrollContainerVerySmall,
          isSmall && styles.scrollContainerSmall,
          isMedium && styles.scrollContainerMedium,
          isTablet && styles.scrollContainerTablet,
          isDesktop && styles.scrollContainerDesktop,
          needsAndroidAdjustment && styles.scrollContainerAndroidShort,
        ]}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[]}
      >
        {/* Header in its own container */}
        <View style={[
          styles.headerContainer,
          isVerySmall && styles.headerContainerVerySmall,
          needsAndroidAdjustment && styles.headerContainerAndroidShort,
        ]}>
          <SootheHeader />
        </View>

        <View style={[
          styles.mainWrapper, 
          loading && { opacity: 0.3 },
          isVerySmall && styles.mainWrapperVerySmall,
          isSmall && styles.mainWrapperSmall,
          isMedium && styles.mainWrapperMedium,
          isTablet && styles.mainWrapperTablet,
          needsAndroidAdjustment && styles.mainWrapperAndroidShort,
        ]}>
          {view === "balance" ? (
            <View style={[
              styles.desktopContainer,
              isVerySmall && styles.desktopContainerVerySmall,
              isSmall && styles.desktopContainerSmall,
              isMedium && styles.desktopContainerMedium,
              isTablet && styles.desktopContainerTablet,
              isDesktop && styles.desktopContainerDesktop,
              needsAndroidAdjustment && styles.desktopContainerAndroidShort,
            ]}>
              <View style={[
                styles.balanceHeader,
                isVerySmall && styles.balanceHeaderVerySmall,
                isSmall && styles.balanceHeaderSmall,
                isMedium && styles.balanceHeaderMedium,
                isTablet && styles.balanceHeaderTablet,
                needsAndroidAdjustment && styles.balanceHeaderAndroidShort,
              ]}>
                <Text style={[
                  styles.balanceTitle,
                  isVerySmall && styles.balanceTitleVerySmall,
                  isSmall && styles.balanceTitleSmall,
                  isMedium && styles.balanceTitleMedium,
                  isTablet && styles.balanceTitleTablet,
                  isDesktop && styles.balanceTitleDesktop,
                  needsAndroidAdjustment && styles.balanceTitleAndroidShort,
                ]}>
                 Wallet ₹{balance}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.navyBtn,
                    isVerySmall && styles.navyBtnVerySmall,
                    isSmall && styles.navyBtnSmall,
                    isMedium && styles.navyBtnMedium,
                    isTablet && styles.navyBtnTablet,
                    isDesktop && styles.navyBtnDesktop,
                    needsAndroidAdjustment && styles.navyBtnAndroidShort,
                  ]}
                  onPress={() => fetchHistory(1)}
                >
                  <Text style={[
                    styles.navyBtnText,
                    isVerySmall && styles.navyBtnTextVerySmall,
                    isSmall && styles.navyBtnTextSmall,
                    isMedium && styles.navyBtnTextMedium,
                    isTablet && styles.navyBtnTextTablet,
                    isDesktop && styles.navyBtnTextDesktop,
                    needsAndroidAdjustment && styles.navyBtnTextAndroidShort,
                  ]}>
                    TRANSACTION HISTORY
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[
                styles.balanceBody,
                isVerySmall && styles.balanceBodyVerySmall,
                isSmall && styles.balanceBodySmall,
                isMedium && styles.balanceBodyMedium,
                isTablet && styles.balanceBodyTablet,
                needsAndroidAdjustment && styles.balanceBodyAndroidShort,
              ]}>
                <Text style={[
                  styles.walletValueText,
                  isVerySmall && styles.walletValueTextVerySmall,
                  isSmall && styles.walletValueTextSmall,
                  isMedium && styles.walletValueTextMedium,
                  isTablet && styles.walletValueTextTablet,
                  isDesktop && styles.walletValueTextDesktop,
                  needsAndroidAdjustment && styles.walletValueTextAndroidShort,
                ]}>
                  Wallet ₹0.00
                </Text>
                <TouchableOpacity 
                  style={[
                    styles.navyBtn1,
                    isVerySmall && styles.navyBtn1VerySmall,
                    isSmall && styles.navyBtn1Small,
                    isMedium && styles.navyBtn1Medium,
                    isTablet && styles.navyBtn1Tablet,
                    isDesktop && styles.navyBtn1Desktop,
                    needsAndroidAdjustment && styles.navyBtn1AndroidShort,
                  ]} 
                  onPress={() => router.push('/screens/AddWalletBalance')}
                >
                  <Text style={[
                    styles.navyBtnText,
                    isVerySmall && styles.navyBtnTextVerySmall,
                    isSmall && styles.navyBtnTextSmall,
                    isMedium && styles.navyBtnTextMedium,
                    isTablet && styles.navyBtnTextTablet,
                    isDesktop && styles.navyBtnTextDesktop,
                    needsAndroidAdjustment && styles.navyBtnTextAndroidShort,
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
              isTablet && styles.desktopContainerTablet,
              isDesktop && styles.desktopContainerDesktop,
              needsAndroidAdjustment && styles.desktopContainerAndroidShort,
            ]}>
              <TouchableOpacity
                style={[
                  styles.backButton,
                  isVerySmall && styles.backButtonVerySmall,
                  isSmall && styles.backButtonSmall,
                  isMedium && styles.backButtonMedium,
                  isTablet && styles.backButtonTablet,
                  isDesktop && styles.backButtonDesktop,
                  needsAndroidAdjustment && styles.backButtonAndroidShort,
                ]}
                onPress={() => setView("balance")}
              >
                <ChevronLeft 
                  color="#000" 
                  size={isVerySmall ? 20 : isSmall ? 22 : isMedium ? 24 : isTablet ? 26 : isDesktop ? 28 : 30} 
                />
                <Text style={[
                  styles.backButtonText,
                  isVerySmall && styles.backButtonTextVerySmall,
                  isSmall && styles.backButtonTextSmall,
                  isMedium && styles.backButtonTextMedium,
                  isTablet && styles.backButtonTextTablet,
                  isDesktop && styles.backButtonTextDesktop,
                  needsAndroidAdjustment && styles.backButtonTextAndroidShort,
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
                  isMedium && styles.listPaddingMedium,
                  isTablet && styles.listPaddingTablet,
                  isDesktop && styles.listPaddingDesktop,
                  needsAndroidAdjustment && styles.listPaddingAndroidShort,
                ]}
                showsVerticalScrollIndicator={false}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: "#fff" 
  },
  safeAreaAndroidShort: {
    paddingBottom: 20,
  },
  
  // Scroll container
  scrollContainer: { 
    flexGrow: 1,
    paddingBottom: 60,
  },
  scrollContainerVerySmall: {
    paddingBottom: 40,
  },
  scrollContainerSmall: {
    paddingBottom: 45,
  },
  scrollContainerMedium: {
    paddingBottom: 50,
  },
  scrollContainerTablet: {
    paddingBottom: 55,
  },
  scrollContainerDesktop: {
    paddingBottom: 60,
  },
  scrollContainerAndroidShort: {
    paddingBottom: 35,
  },
  
  // Header container
  headerContainer: {
    width: '100%',
    ...Platform.select({
      web: {
        position: 'relative',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000
      },
      android: {
        elevation: 3,
        backgroundColor: '#fff',
      }
    })
  },
  headerContainerVerySmall: {
    ...Platform.select({
      android: {
        elevation: 2,
      }
    })
  },
  headerContainerAndroidShort: {
    paddingTop: 5,
  },
  
  centerLoader: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  
  // Main wrapper
  mainWrapper: { 
    flex: 1, 
    width: "100%",
    minHeight: 500,
  },
  mainWrapperVerySmall: {
    minHeight: 400,
  },
  mainWrapperSmall: {
    minHeight: 450,
  },
  mainWrapperMedium: {
    minHeight: 480,
  },
  mainWrapperTablet: {
    minHeight: 520,
  },
  mainWrapperAndroidShort: {
    minHeight: 350,
  },
  
  // Desktop container
  desktopContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 1400,
    alignSelf: "center",
    paddingHorizontal: "4%",
    paddingTop: 40,
    paddingBottom: 40,
  },
  desktopContainerVerySmall: {
    paddingHorizontal: 15,
    paddingTop: 25,
    paddingBottom: 30,
  },
  desktopContainerSmall: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 35,
  },
  desktopContainerMedium: {
    paddingHorizontal: "6%",
    paddingTop: 35,
    paddingBottom: 40,
  },
  desktopContainerTablet: {
    paddingHorizontal: "8%",
    paddingTop: 40,
    paddingBottom: 45,
  },
  desktopContainerDesktop: {
    paddingTop: 50,
    paddingBottom: 50,
  },
  desktopContainerAndroidShort: {
    paddingBottom: 25,
    paddingTop: 20,
  },
  
  // Balance header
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
    marginBottom: 35,
  },
  balanceHeaderMedium: {
    marginBottom: 40,
  },
  balanceHeaderTablet: {
    marginBottom: 45,
  },
  balanceHeaderAndroidShort: {
    marginBottom: 25,
    gap: 15,
  },
  
  // Balance title
  balanceTitle: { 
    fontSize: 25, 
    fontWeight: "700", 
    color: "#000" 
  },
  balanceTitleVerySmall: { 
    fontSize: 20 
  },
  balanceTitleSmall: { 
    fontSize: 22 
  },
  balanceTitleMedium: { 
    fontSize: 23 
  },
  balanceTitleTablet: { 
    fontSize: 24 
  },
  balanceTitleDesktop: { 
    fontSize: 26 
  },
  balanceTitleAndroidShort: { 
    fontSize: 19,
    textAlign: 'center',
    width: '100%',
  },
  
  // Balance body
  balanceBody: { 
    alignItems: "flex-start",
    minHeight: 200,
  },
  balanceBodyVerySmall: { 
    alignItems: "flex-start", 
    width: "100%",
    minHeight: 150,
  },
  balanceBodySmall: { 
    alignItems: "flex-start",
    minHeight: 170,
  },
  balanceBodyMedium: {
    minHeight: 180,
  },
  balanceBodyTablet: {
    minHeight: 190,
  },
  balanceBodyAndroidShort: {
    minHeight: 140,
    width: '100%',
    alignItems: 'center',
  },
  
  // Wallet value text
  walletValueText: { 
    fontSize: 20, 
    color: "#3F414D", 
    marginBottom: 25 
  },
  walletValueTextVerySmall: { 
    fontSize: 18, 
    marginBottom: 20 
  },
  walletValueTextSmall: { 
    fontSize: 19, 
    marginBottom: 22 
  },
  walletValueTextMedium: { 
    fontSize: 19.5, 
    marginBottom: 23 
  },
  walletValueTextTablet: { 
    fontSize: 20, 
    marginBottom: 24 
  },
  walletValueTextDesktop: { 
    fontSize: 21, 
    marginBottom: 26 
  },
  walletValueTextAndroidShort: { 
    fontSize: 17,
    marginBottom: 18,
    textAlign: 'center',
  },
  
  // Navy button (TRANSACTION HISTORY) - FIXED FOR ANDROID
  navyBtn: {
    backgroundColor: "#0a1f44",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 6,
    height: 48,
    minWidth: 200,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 3,
        minHeight: 48,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      }
    })
  },
  navyBtnVerySmall: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    height: 42,
    minWidth: 180,
    alignSelf: "stretch",
  },
  navyBtnSmall: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    height: 44,
    minWidth: 190,
  },
  navyBtnMedium: {
    minWidth: 195,
    height: 46,
  },
  navyBtnTablet: {
    minWidth: 200,
    height: 48,
  },
  navyBtnDesktop: {
    minWidth: 210,
    height: 50,
  },
  navyBtnAndroidShort: {
    height: 50,
    minWidth: '100%',
    marginTop: 5,
    marginBottom: 5,
    paddingVertical: 15,
  },
  
  // Navy button 1 (ADD BALANCE) - FIXED FOR ANDROID
  navyBtn1: {
    backgroundColor: "#0a1f44",
    paddingHorizontal: 25,
    paddingVertical: 14,
    borderRadius: 6,
    height: 48,
    minWidth: 140,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 3,
        minHeight: 48,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      }
    })
  },
  navyBtn1VerySmall: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    height: 42,
    minWidth: 130,
  },
  navyBtn1Small: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    height: 44,
    minWidth: 135,
  },
  navyBtn1Medium: {
    minWidth: 138,
    height: 46,
  },
  navyBtn1Tablet: {
    minWidth: 140,
    height: 48,
  },
  navyBtn1Desktop: {
    minWidth: 145,
    height: 50,
  },
  navyBtn1AndroidShort: {
    height: 50,
    minWidth: '100%',
    marginTop: 5,
    marginBottom: 5,
    paddingVertical: 15,
  },
  
  // Navy button text - FIXED FOR ANDROID
  navyBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.8,
    textAlign: 'center',
    textAlignVertical: 'center',
    ...Platform.select({
      android: {
        includeFontPadding: false,
        lineHeight: 16,
      },
      ios: {
        lineHeight: undefined,
      }
    })
  },
  navyBtnTextVerySmall: {
    fontSize: 11,
    letterSpacing: 0.5,
  },
  navyBtnTextSmall: {
    fontSize: 12,
    letterSpacing: 0.6,
  },
  navyBtnTextMedium: {
    fontSize: 12.5,
    letterSpacing: 0.7,
  },
  navyBtnTextTablet: {
    fontSize: 13,
    letterSpacing: 0.8,
  },
  navyBtnTextDesktop: {
    fontSize: 14,
    letterSpacing: 0.9,
  },
  navyBtnTextAndroidShort: {
    fontSize: 12,
    letterSpacing: 0.5,
    lineHeight: 14,
  },
  
  // Back button
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
    paddingVertical: 12,
    paddingHorizontal: 8,
    ...Platform.select({
      android: {
        minHeight: 48,
      }
    })
  },
  backButtonVerySmall: {
    marginBottom: 25,
    paddingVertical: 10,
  },
  backButtonSmall: {
    marginBottom: 30,
    paddingVertical: 11,
  },
  backButtonMedium: {
    marginBottom: 35,
  },
  backButtonTablet: {
    marginBottom: 38,
  },
  backButtonDesktop: {
    marginBottom: 40,
  },
  backButtonAndroidShort: {
    marginBottom: 25,
    paddingVertical: 14,
    minHeight: 50,
  },
  
  // Back button text
  backButtonText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    marginLeft: 12,
    ...Platform.select({
      android: {
        includeFontPadding: false,
        textAlignVertical: 'center',
      }
    })
  },
  backButtonTextVerySmall: {
    fontSize: 18,
    marginLeft: 10,
  },
  backButtonTextSmall: {
    fontSize: 20,
    marginLeft: 11,
  },
  backButtonTextMedium: {
    fontSize: 22,
  },
  backButtonTextTablet: {
    fontSize: 23,
  },
  backButtonTextDesktop: {
    fontSize: 24,
  },
  backButtonTextAndroidShort: {
    fontSize: 19,
    marginLeft: 10,
    lineHeight: 22,
  },
  
  // List padding
  listPadding: { 
    paddingBottom: 80 
  },
  listPaddingVerySmall: { 
    paddingBottom: 50 
  },
  listPaddingSmall: { 
    paddingBottom: 60 
  },
  listPaddingMedium: { 
    paddingBottom: 70 
  },
  listPaddingTablet: { 
    paddingBottom: 75 
  },
  listPaddingDesktop: { 
    paddingBottom: 80 
  },
  listPaddingAndroidShort: { 
    paddingBottom: 45
  },

  // History item styles
  historyItemBlock: { 
    width: "100%", 
    marginBottom: 15 
  },
  historyItemBlockVerySmall: { 
    marginBottom: 10 
  },
  historyItemBlockSmall: { 
    marginBottom: 12 
  },
  historyItemBlockMedium: { 
    marginBottom: 13 
  },
  historyItemBlockAndroidShort: { 
    marginBottom: 8 
  },
  
  historyMainContent: { 
    flexDirection: "row", 
    justifyContent: "space-between" 
  },
  historyMainContentVerySmall: { 
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 15,
  },
  historyMainContentSmall: {
    gap: 20,
  },
  historyMainContentMedium: {
    gap: 25,
  },
  historyMainContentAndroidShort: {
    gap: 12,
  },
  
  historyInfoCol: { 
    flex: 1 
  },
  historyInfoColVerySmall: {
    width: '100%',
  },
  
  amountCol: { 
    alignItems: "flex-end" 
  },
  amountColVerySmall: {
    alignItems: 'flex-start',
    marginTop: 5,
  },
  amountColAndroidShort: {
    alignSelf: 'flex-start',
  },

  orderTitle: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#000" 
  },
  orderTitleVerySmall: { 
    fontSize: 16 
  },
  orderTitleSmall: { 
    fontSize: 17 
  },
  orderTitleMedium: { 
    fontSize: 17.5 
  },
  orderTitleAndroidShort: { 
    fontSize: 15,
    lineHeight: 18,
  },
  
  orderDate: { 
    fontSize: 15, 
    color: "#555", 
    marginTop: 5 
  },
  orderDateVerySmall: { 
    fontSize: 13, 
    marginTop: 3 
  },
  orderDateSmall: { 
    fontSize: 14, 
    marginTop: 4 
  },
  orderDateMedium: { 
    fontSize: 14.5, 
    marginTop: 4 
  },
  orderDateAndroidShort: { 
    fontSize: 12,
    marginTop: 2,
    lineHeight: 15,
  },
  
  amountText: { 
    fontSize: 18, 
    fontWeight: "800" 
  },
  amountTextVerySmall: { 
    fontSize: 16, 
    marginTop: 5 
  },
  amountTextSmall: { 
    fontSize: 17 
  },
  amountTextMedium: { 
    fontSize: 17.5 
  },
  amountTextAndroidShort: { 
    fontSize: 15,
    lineHeight: 18,
  },
  
  productInfoToggle: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#002157",
    alignSelf: "flex-start",
    paddingBottom: 3,
  },
  productInfoToggleVerySmall: {
    marginTop: 10,
  },
  productInfoToggleSmall: {
    marginTop: 12,
  },
  productInfoToggleMedium: {
    marginTop: 14,
  },
  productInfoToggleAndroidShort: {
    marginTop: 8,
    paddingBottom: 2,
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
  productInfoTextMedium: {
    fontSize: 13.5,
  },
  productInfoTextAndroidShort: {
    fontSize: 11,
    lineHeight: 14,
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
  expandedGrayBoxMedium: {
    padding: 19,
  },
  expandedGrayBoxAndroidShort: {
    marginTop: 12,
    padding: 12,
    gap: 12,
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
  prodImageWrapperSmall: {
    padding: 4,
  },
  prodImageWrapperAndroidShort: {
    padding: 3,
  },
  
  prodImage: { 
    width: 45, 
    height: 70 
  },
  prodImageVerySmall: { 
    width: 40, 
    height: 60 
  },
  prodImageSmall: { 
    width: 42, 
    height: 65 
  },
  prodImageMedium: { 
    width: 43, 
    height: 68 
  },
  prodImageAndroidShort: { 
    width: 35, 
    height: 55 
  },
  
  prodTextContent: { 
    marginLeft: 25 
  },
  prodTextContentVerySmall: { 
    marginLeft: 0, 
    width: "100%" 
  },
  prodTextContentSmall: {
    marginLeft: 20,
  },
  prodTextContentAndroidShort: {
    marginLeft: 15,
    flex: 1,
  },
  
  prodName: { 
    fontSize: 17, 
    fontWeight: "700", 
    color: "#000" 
  },
  prodNameVerySmall: { 
    fontSize: 15 
  },
  prodNameSmall: { 
    fontSize: 16 
  },
  prodNameMedium: { 
    fontSize: 16.5 
  },
  prodNameAndroidShort: { 
    fontSize: 14,
    lineHeight: 17,
  },
  
  prodStats: { 
    fontSize: 15, 
    color: "#444", 
    marginTop: 6 
  },
  prodStatsVerySmall: { 
    fontSize: 13, 
    marginTop: 4 
  },
  prodStatsSmall: { 
    fontSize: 14, 
    marginTop: 5 
  },
  prodStatsMedium: { 
    fontSize: 14.5, 
    marginTop: 5 
  },
  prodStatsAndroidShort: { 
    fontSize: 12,
    marginTop: 3,
    lineHeight: 15,
  },

  bottomDivider: { 
    height: 1, 
    backgroundColor: "#E0E0E0", 
    marginTop: 20 
  },
  bottomDividerVerySmall: { 
    marginTop: 15 
  },
  bottomDividerAndroidShort: { 
    marginTop: 12 
  },

  paginationRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 60,
    marginBottom: 40,
    gap: 15,
    flexWrap: 'wrap',
  },
  paginationRowVerySmall: {
    gap: 10,
    marginTop: 40,
    marginBottom: 30,
  },
  paginationRowSmall: {
    gap: 12,
    marginTop: 50,
    marginBottom: 35,
  },
  paginationRowMedium: {
    gap: 14,
    marginTop: 55,
    marginBottom: 38,
  },
  paginationRowAndroidShort: {
    gap: 8,
    marginTop: 35,
    marginBottom: 25,
  },
  
  pageCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E7E4D3",
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      android: {
        elevation: 2,
      }
    })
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
  pageCircleMedium: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
  },
  pageCircleAndroidShort: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginVertical: 3,
  },
  
  activePageCircle: { 
    backgroundColor: "#D9D6C1" 
  },
  
  pageText: { 
    fontSize: 18, 
    color: "#333",
    ...Platform.select({
      android: {
        includeFontPadding: false,
        textAlignVertical: 'center',
      }
    })
  },
  pageTextVerySmall: { 
    fontSize: 14 
  },
  pageTextSmall: { 
    fontSize: 16 
  },
  pageTextMedium: { 
    fontSize: 17 
  },
  pageTextAndroidShort: { 
    fontSize: 14,
    lineHeight: 16,
  },
  
  activePageText: { 
    fontWeight: "800", 
    color: "#002157" 
  },

  // Additional Android specific fixes
  androidTextFix: Platform.select({
    android: {
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
  }),
  androidButtonFix: Platform.select({
    android: {
      minHeight: 48,
      justifyContent: 'center',
      alignItems: 'center',
    },
  }),
});









// import { useRouter } from "expo-router";
// import { ChevronDown, ChevronLeft, ChevronUp } from "lucide-react-native";
// import { useEffect, useState } from "react";
// import {
//   ActivityIndicator,
//   FlatList,
//   Image,
//   SafeAreaView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   useWindowDimensions,
// } from "react-native";
// import { useAuth } from "../context/AuthContext";
// import LogoLoader from "./components/LogoLoader";
// import SootheHeader from "./components/SootheHeader";

// const BASE_URL =
//   "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet.getWalletHistory";

//   const BALANCE_URL = "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/wallet";

// export default function WalletScreen({ navigation }) {
//   const router = useRouter();
//   const { width } = useWindowDimensions();
//   const { user } = useAuth();
  
//   // Define responsive breakpoints
//   const isVerySmall = width <= 360;  // iPhone SE, small Android phones
//   const isSmall = width <= 480;      // Small phones
//   const isMedium = width <= 768;     // Tablets in portrait
//   const isLarge = width > 768;       // Tablets in landscape, desktops
  
//   const isMobile = width < 768;
//   const {  isLoading: authLoading } = useAuth();
//   const [view, setView] = useState("balance");
//   const [loading, setLoading] = useState(false);
//   const [history, setHistory] = useState([]);
//   const [pagination, setPagination] = useState({ page: 1, pages: 1 });
//   const [expandedId, setExpandedId] = useState(null);
//   const [balance, setBalance] = useState("0.00"); // State for wallet balance
//   /* ================= AUTH PROTECTION ================= */
//   useEffect(() => {
//     // 2. ONLY redirect if auth has finished loading AND there is no user
//     if (!authLoading && !user) {
//       const timeout = setTimeout(() => {
//         router.replace("/signin");
//       }, 0);
//       return () => clearTimeout(timeout);
//     }
    
//     // 3. Fetch data only if we are sure the user exists
//     if (!authLoading && user) {
//       fetchWalletBalance();
//     }
//   }, [user, authLoading]); // 4. Add authLoading to the dependency array

// if (authLoading) {
//     return (
//       <View style={styles.centerLoader}>
//         <ActivityIndicator size="large" color="#0a1f44" />
//       </View>
//     );
//   }
// /* ================= walllet Balance  ================= */


//   const fetchWalletBalance = async () => {
//     try {
//       const customerId = user?.customer_id;
//       const response = await fetch(`${BALANCE_URL}&customer_id=${customerId}`);
//       const json = await response.json();

//       if (json.success && json.data) {
//         // Ensure we format the number to 2 decimal places
//         const amount = parseFloat(json.data.balance || 0).toFixed(2);
//         setBalance(amount);
//       }
//     } catch (error) {
//       console.error("Balance fetch error:", error);
//     }
//   };

//   // Prevent rendering content while redirecting
//   if (!user) {
//     return (
//       <View style={styles.centerLoader}>
//         <ActivityIndicator size="large" color="#0a1f44" />
//       </View>
//     );
//   }

//   const fetchHistory = async (pageNumber = 1) => {
//     setLoading(true);
//     try {
//       const customerId = user?.customer_id;
//       const url = `${BASE_URL}&customer_id=${customerId}&page=${pageNumber}&limit=50`;
//       const response = await fetch(url);
//       const json = await response.json();

//       if (json.success) {
//         setHistory(json.data);
//         setPagination(json.pagination);
//         setView("history");
//       }
//     } catch (error) {
//       console.error("History fetch error:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const renderPagination = () => {
//     const pages = [];
//     const totalPages = pagination.pages;
//     const maxVisiblePages = isVerySmall ? 5 : isSmall ? 7 : isMedium ? 9 : 11;
    
//     for (let i = 1; i <= Math.min(totalPages, maxVisiblePages); i++) {
//       pages.push(
//         <TouchableOpacity
//           key={i}
//           style={[
//             styles.pageCircle,
//             pagination.page === i && styles.activePageCircle,
//             isVerySmall && styles.pageCircleVerySmall,
//             isSmall && styles.pageCircleSmall,
//           ]}
//           onPress={() => fetchHistory(i)}
//         >
//           <Text
//             style={[
//               styles.pageText,
//               pagination.page === i && styles.activePageText,
//               isVerySmall && styles.pageTextVerySmall,
//               isSmall && styles.pageTextSmall,
//             ]}
//           >
//             {i}
//           </Text>
//         </TouchableOpacity>,
//       );
//     }
//     return <View style={[styles.paginationRow, isVerySmall && { gap: 8 }]}>{pages}</View>;
//   };

//   const renderHistoryItem = ({ item }) => {
//     const isExpanded = expandedId === item.wallet_id;
//     const isDebit = item.type === "D";

//     return (
//       <View style={[
//         styles.historyItemBlock,
//         isVerySmall && styles.historyItemBlockVerySmall,
//         isSmall && styles.historyItemBlockSmall,
//       ]}>
//         <View style={[
//           styles.historyMainContent,
//           isVerySmall && styles.historyMainContentVerySmall,
//         ]}>
//           <View style={styles.historyInfoCol}>
//             <Text style={[
//               styles.orderTitle,
//               isVerySmall && styles.orderTitleVerySmall,
//               isSmall && styles.orderTitleSmall,
//             ]}>
//               {item.description}
//             </Text>
//             <Text style={[
//               styles.orderDate,
//               isVerySmall && styles.orderDateVerySmall,
//               isSmall && styles.orderDateSmall,
//             ]}>
//               Date : {item.date.split(" ")[0]}
//             </Text>

//             <TouchableOpacity
//               style={[
//                 styles.productInfoToggle,
//                 isVerySmall && styles.productInfoToggleVerySmall,
//               ]}
//               onPress={() => setExpandedId(isExpanded ? null : item.wallet_id)}
//             >
//               <Text style={[
//                 styles.productInfoText,
//                 isVerySmall && styles.productInfoTextVerySmall,
//                 isSmall && styles.productInfoTextSmall,
//               ]}>
//                 PRODUCTS INFO
//               </Text>
//               {isExpanded ? (
//                 <ChevronUp size={isVerySmall ? 12 : 14} color="#002157" />
//               ) : (
//                 <ChevronDown size={isVerySmall ? 12 : 14} color="#002157" />
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.amountCol}>
//             <Text
//               style={[
//                 styles.amountText,
//                 isVerySmall && styles.amountTextVerySmall,
//                 isSmall && styles.amountTextSmall,
//                 { color: isDebit ? "#ff0000" : "#2e7d32" },
//               ]}
//             >
//               {isDebit ? "-" : "+"} {item.amount}
//             </Text>
//           </View>
//         </View>

//         {isExpanded &&
//           item.line_items[0]?.map((prod, idx) => (
//             <View key={idx} style={[
//               styles.expandedGrayBox,
//               isVerySmall && styles.expandedGrayBoxVerySmall,
//               isSmall && styles.expandedGrayBoxSmall,
//             ]}>
//               <View style={[
//                 styles.prodImageWrapper,
//                 isVerySmall && styles.prodImageWrapperVerySmall,
//               ]}>
//                 <Image
//                   source={{ uri: prod.image }}
//                   style={[
//                     styles.prodImage,
//                     isVerySmall && styles.prodImageVerySmall,
//                     isSmall && styles.prodImageSmall,
//                   ]}
//                   resizeMode="contain"
//                 />
//               </View>
//               <View style={[
//                 styles.prodTextContent,
//                 isVerySmall && styles.prodTextContentVerySmall,
//               ]}>
//                 <Text style={[
//                   styles.prodName,
//                   isVerySmall && styles.prodNameVerySmall,
//                   isSmall && styles.prodNameSmall,
//                 ]}>
//                   {prod.name} ({prod.option_name})
//                 </Text>
//                 <Text style={[
//                   styles.prodStats,
//                   isVerySmall && styles.prodStatsVerySmall,
//                   isSmall && styles.prodStatsSmall,
//                 ]}>
//                   Qty: {prod.quantity} | Price: {prod.price}
//                 </Text>
//               </View>
//             </View>
//           ))}

//         <View style={styles.bottomDivider} />
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <LogoLoader visible={loading} message="Loading..." />
//       <SootheHeader />

//       <View style={[styles.mainWrapper, loading && { opacity: 0.3 }]}>
//         {view === "balance" ? (
//           <View style={[
//             styles.desktopContainer,
//             isVerySmall && styles.desktopContainerVerySmall,
//             isSmall && styles.desktopContainerSmall,
//             isMedium && styles.desktopContainerMedium,
//           ]}>
//             <View style={[
//               styles.balanceHeader,
//               isVerySmall && styles.balanceHeaderVerySmall,
//               isSmall && styles.balanceHeaderSmall,
//               isMedium && styles.balanceHeaderMedium,
//             ]}>
//               <Text style={[
//                 styles.balanceTitle,
//                 isVerySmall && styles.balanceTitleVerySmall,
//                 isSmall && styles.balanceTitleSmall,
//                 isMedium && styles.balanceTitleMedium,
//               ]}>
//                Wallet {balance}
//               </Text>
//               <TouchableOpacity
//                 style={[
//                   styles.navyBtn,
//                   isVerySmall && styles.navyBtnVerySmall,
//                   isSmall && styles.navyBtnSmall,
//                   isMedium && styles.navyBtnMedium,
//                 ]}
//                 onPress={() => fetchHistory(1)}
//               >
//                 <Text style={[
//                   styles.navyBtnText,
//                   isVerySmall && styles.navyBtnTextVerySmall,
//                   isSmall && styles.navyBtnTextSmall,
//                   isMedium && styles.navyBtnTextMedium,
//                 ]}>
//                   TRANSACTION HISTORY
//                 </Text>
//               </TouchableOpacity>
//             </View>

//             <View style={[
//               styles.balanceBody,
//               isVerySmall && styles.balanceBodyVerySmall,
//               isSmall && styles.balanceBodySmall,
//             ]}>
//               <Text style={[
//                 styles.walletValueText,
//                 isVerySmall && styles.walletValueTextVerySmall,
//                 isSmall && styles.walletValueTextSmall,
//                 isMedium && styles.walletValueTextMedium,
//               ]}>
//                 Wallet 0.00
//               </Text>
//               <TouchableOpacity 
//                 style={[
//                   styles.navyBtn1,
//                   isVerySmall && styles.navyBtn1VerySmall,
//                   isSmall && styles.navyBtn1Small,
//                   isMedium && styles.navyBtn1Medium,
//                 ]} 
// onPress={() => router.push('/screens/AddWalletBalance')}
//               >
//                 <Text style={[
//                   styles.navyBtnText,
//                   isVerySmall && styles.navyBtnTextVerySmall,
//                   isSmall && styles.navyBtnTextSmall,
//                   isMedium && styles.navyBtnTextMedium,
//                 ]}>
//                   ADD BALANCE
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         ) : (
//           <View style={[
//             styles.desktopContainer,
//             isVerySmall && styles.desktopContainerVerySmall,
//             isSmall && styles.desktopContainerSmall,
//             isMedium && styles.desktopContainerMedium,
//           ]}>
//             <TouchableOpacity
//               style={[
//                 styles.backButton,
//                 isVerySmall && styles.backButtonVerySmall,
//                 isSmall && styles.backButtonSmall,
//                 isMedium && styles.backButtonMedium,
//               ]}
//               onPress={() => setView("balance")}
//             >
//               <ChevronLeft 
//                 color="#000" 
//                 size={isVerySmall ? 20 : isSmall ? 24 : 28} 
//               />
//               <Text style={[
//                 styles.backButtonText,
//                 isVerySmall && styles.backButtonTextVerySmall,
//                 isSmall && styles.backButtonTextSmall,
//                 isMedium && styles.backButtonTextMedium,
//               ]}>
//                 Transaction History
//               </Text>
//             </TouchableOpacity>

//             <FlatList
//               data={history}
//               renderItem={renderHistoryItem}
//               keyExtractor={(item) => item.wallet_id.toString()}
//               ListFooterComponent={renderPagination}
//               contentContainerStyle={[
//                 styles.listPadding,
//                 isVerySmall && styles.listPaddingVerySmall,
//                 isSmall && styles.listPaddingSmall,
//               ]}
//               showsVerticalScrollIndicator={false}
//             />
//           </View>
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   safeArea: { flex: 1, backgroundColor: "#fff" },
//   centerLoader: { flex: 1, justifyContent: "center", alignItems: "center" },
//   mainWrapper: { flex: 1, width: "100%" },
  
//   desktopContainer: {
//     flex: 1,
//     width: "100%",
//     maxWidth: 1400,
//     alignSelf: "center",
//     paddingHorizontal: "4%",
//     paddingTop: 140,
//   },
//   desktopContainerVerySmall: {
//     paddingHorizontal: 15,
//     paddingTop: 100,
//   },
//   desktopContainerSmall: {
//     paddingHorizontal: 20,
//     paddingTop: 120,
//   },
//   desktopContainerMedium: {
//     paddingHorizontal: "6%",
//     paddingTop: 130,
//   },

//   balanceHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 50,
//   },
//   balanceHeaderVerySmall: {
//     flexDirection: "column",
//     alignItems: "flex-start",
//     gap: 20,
//     marginBottom: 30,
//   },
//   balanceHeaderSmall: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 15,
//     marginBottom: 40,
//   },
//   balanceHeaderMedium: {
//     marginBottom: 45,
//   },

//   balanceTitle: { fontSize: 25, fontWeight: "700", color: "#000" },
//   balanceTitleVerySmall: { fontSize: 22 },
//   balanceTitleSmall: { fontSize: 23 },
//   balanceTitleMedium: { fontSize: 24 },
  
//   balanceBody: { alignItems: "flex-start" },
//   balanceBodyVerySmall: { alignItems: "flex-start", width: "100%" },
//   balanceBodySmall: { alignItems: "flex-start" },
  
//   walletValueText: { fontSize: 20, color: "#3F414D", marginBottom: 25 },
//   walletValueTextVerySmall: { fontSize: 18, marginBottom: 20 },
//   walletValueTextSmall: { fontSize: 19, marginBottom: 22 },
//   walletValueTextMedium: { fontSize: 19.5, marginBottom: 23 },
  
//   navyBtn: {
//     backgroundColor: "#0a1f44",
//     paddingHorizontal: 25,
//     paddingVertical: 14,
//     borderRadius: 6,
//     height: 36,
//     width: 200,
//   },
//   navyBtnVerySmall: {
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     height: 32,
//     width: 180,
//     alignSelf: "flex-start",
//   },
//   navyBtnSmall: {
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     height: 34,
//     width: 190,
//   },
//   navyBtnMedium: {
//     width: 195,
//   },
  
//   navyBtn1: {
//     backgroundColor: "#0a1f44",
//     paddingHorizontal: 25,
//     paddingVertical: 14,
//     borderRadius: 6,
//     height: 36,
//     width: 140,
//   },
//   navyBtn1VerySmall: {
//     paddingHorizontal: 15,
//     paddingVertical: 10,
//     height: 32,
//     width: 130,
//   },
//   navyBtn1Small: {
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     height: 34,
//     width: 135,
//   },
//   navyBtn1Medium: {
//     width: 138,
//   },
  
//   navyBtnText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "400",
//     letterSpacing: 0.8,
//   },
//   navyBtnTextVerySmall: {
//     fontSize: 10,
//     letterSpacing: 0.5,
//   },
//   navyBtnTextSmall: {
//     fontSize: 11,
//     letterSpacing: 0.6,
//   },
//   navyBtnTextMedium: {
//     fontSize: 11.5,
//     letterSpacing: 0.7,
//   },

//   backButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 50,
//     marginLeft: -10,
//   },
//   backButtonVerySmall: {
//     marginBottom: 30,
//     marginLeft: -5,
//   },
//   backButtonSmall: {
//     marginBottom: 40,
//     marginLeft: -8,
//   },
//   backButtonMedium: {
//     marginBottom: 45,
//   },
  
//   backButtonText: {
//     fontSize: 28,
//     fontWeight: "700",
//     color: "#000",
//     marginLeft: 10,
//   },
//   backButtonTextVerySmall: {
//     fontSize: 20,
//     marginLeft: 8,
//   },
//   backButtonTextSmall: {
//     fontSize: 24,
//     marginLeft: 9,
//   },
//   backButtonTextMedium: {
//     fontSize: 26,
//   },
  
//   listPadding: { paddingBottom: 60 },
//   listPaddingVerySmall: { paddingBottom: 40 },
//   listPaddingSmall: { paddingBottom: 50 },

//   historyItemBlock: { width: "100%", marginBottom: 10 },
//   historyItemBlockVerySmall: { marginBottom: 8 },
//   historyItemBlockSmall: { marginBottom: 9 },
  
//   historyMainContent: { flexDirection: "row", justifyContent: "space-between" },
//   historyMainContentVerySmall: { 
//     flexDirection: "column",
//     alignItems: "flex-start",
//     gap: 15,
//   },
  
//   historyInfoCol: { flex: 1 },
//   amountCol: { alignItems: "flex-end" },

//   orderTitle: { fontSize: 18, fontWeight: "700", color: "#000" },
//   orderTitleVerySmall: { fontSize: 16 },
//   orderTitleSmall: { fontSize: 17 },
  
//   orderDate: { fontSize: 15, color: "#555", marginTop: 5 },
//   orderDateVerySmall: { fontSize: 13, marginTop: 3 },
//   orderDateSmall: { fontSize: 14, marginTop: 4 },
  
//   amountText: { fontSize: 18, fontWeight: "800" },
//   amountTextVerySmall: { fontSize: 16, marginTop: 5 },
//   amountTextSmall: { fontSize: 17 },
  
//   productInfoToggle: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 15,
//     borderBottomWidth: 1,
//     borderBottomColor: "#002157",
//     alignSelf: "flex-start",
//   },
//   productInfoToggleVerySmall: {
//     marginTop: 10,
//   },
  
//   productInfoText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#002157",
//     marginRight: 5,
//   },
//   productInfoTextVerySmall: {
//     fontSize: 12,
//   },
//   productInfoTextSmall: {
//     fontSize: 13,
//   },

//   expandedGrayBox: {
//     flexDirection: "row",
//     marginTop: 20,
//     backgroundColor: "#F7F7F7",
//     padding: 20,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   expandedGrayBoxVerySmall: {
//     marginTop: 15,
//     padding: 15,
//     flexDirection: "column",
//     alignItems: "flex-start",
//     gap: 15,
//   },
//   expandedGrayBoxSmall: {
//     padding: 18,
//   },
  
//   prodImageWrapper: {
//     backgroundColor: "#fff",
//     padding: 5,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#eee",
//   },
//   prodImageWrapperVerySmall: {
//     alignSelf: "center",
//   },
  
//   prodImage: { width: 45, height: 70 },
//   prodImageVerySmall: { width: 40, height: 60 },
//   prodImageSmall: { width: 42, height: 65 },
  
//   prodTextContent: { marginLeft: 25 },
//   prodTextContentVerySmall: { marginLeft: 0, width: "100%" },
  
//   prodName: { fontSize: 17, fontWeight: "700", color: "#000" },
//   prodNameVerySmall: { fontSize: 15 },
//   prodNameSmall: { fontSize: 16 },
  
//   prodStats: { fontSize: 15, color: "#444", marginTop: 6 },
//   prodStatsVerySmall: { fontSize: 13, marginTop: 4 },
//   prodStatsSmall: { fontSize: 14, marginTop: 5 },

//   bottomDivider: { height: 1, backgroundColor: "#E0E0E0", marginTop: 20 },

//   paginationRow: {
//     flexDirection: "row",
//     justifyContent: "center",
//     marginTop: 60,
//     marginBottom: 40,
//     gap: 15,
//   },
//   pageCircle: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     backgroundColor: "#E7E4D3",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageCircleVerySmall: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//   },
//   pageCircleSmall: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//   },
  
//   activePageCircle: { backgroundColor: "#D9D6C1" },
  
//   pageText: { fontSize: 18, color: "#333" },
//   pageTextVerySmall: { fontSize: 14 },
//   pageTextSmall: { fontSize: 16 },
  
//   activePageText: { fontWeight: "800", color: "#002157" },
// });