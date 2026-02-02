import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';

export default function ProductScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1200;

  const [selectedProduct, setSelectedProduct] = useState({
    id: 1,
    name: 'A2 Gir Cow Ghee',
    title: 'Bilona',
    subTitle: 'Organic',
    weight: '320',
    unit: 'Grams',
    fat: '3.2 - 4.2 %',
    protein: '20 - 30',
    proteinLabel: 'Protein (g)',
    image: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?w=800',
  });

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/product.featured&currency=INR');
      const result = await response.json();
      if (result.success === 1 && result.data) {
        const apiProducts = result.data.slice(0, 4).map((item, index) => ({
          id: item.product_id || index + 1,
          name: item.name || 'Product',
          title: item.name?.toLowerCase().includes('milk') ? 'With Creamy Taste' : 'Bilona',
          subTitle: 'Organic',
          weight: item.name?.toLowerCase().includes('milk') ? '500' : '320',
          unit: item.name?.toLowerCase().includes('milk') ? 'ML' : 'Grams',
          fat: item.name?.toLowerCase().includes('milk') ? '3.5 - 4.5 %' : '3.2 - 4.2 %',
          protein: item.name?.toLowerCase().includes('milk') ? '40 - 70' : '20 - 30',
          proteinLabel: item.name?.toLowerCase().includes('milk') ? 'Grams Of Protein' : 'mg Omega 6',         
          image: item.thumb || item.image,
        }));
        setProducts(apiProducts);
        setSelectedProduct(apiProducts[0]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  if (loading) return <View style={[styles.container, {justifyContent: 'center'}]}><ActivityIndicator size="large" color="#02225d" /></View>;

  return (
    <SafeAreaView style={[
        styles.container, 
        isMobile ? styles.mobileMainWrapper : styles.desktopMainWrapper
    ]}>
      
      {/* LEFT SECTION (Info) */}
      <View style={[
          isMobile ? styles.mobileHeader : styles.desktopLeftSection,
          isTablet && styles.tabletLeftSection
      ]}>
        <View style={isMobile ? styles.fixedTextHeight : null}>
          <Text style={[
              styles.productName, 
              isMobile && styles.mobileNameText,
              isTablet && styles.tabletNameText
          ]} numberOfLines={2}>
            {selectedProduct.name}
          </Text>
          <Text style={[styles.desktopBilonaText, isMobile && styles.mobileTitleText]}>
            {selectedProduct.title}
          </Text>
          {!isMobile && <Text style={styles.desktopOrganicText}>{selectedProduct.subTitle}</Text>}
        </View>

        {/* INFO VERTICAL LIST (Desktop) / ROW (Mobile) */}
        <View style={[styles.infoContainer, isMobile && styles.mobileInfoRow]}>
          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox, !isMobile && styles.desktopInfoBox]}>
            <Text style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]}>
              {selectedProduct.weight}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]}>{selectedProduct.unit}</Text>
          </View>

          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox, !isMobile && styles.desktopInfoBox]}>
            <Text style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]}>
              {selectedProduct.fat}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]}>Fat Content</Text>
          </View>

          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox, !isMobile && styles.desktopInfoBox]}>
            <Text style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]}>
              {selectedProduct.protein}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]}>{selectedProduct.proteinLabel}</Text>
          </View>
        </View>
      </View>

      {/* CENTER SECTION (Image) */}
      <View style={[isMobile ? styles.mobileImageArea : styles.desktopCenterSection]}>
        <Image 
          source={{ uri: selectedProduct.image }} 
          style={isMobile ? styles.mobileMainImg : styles.desktopMainImg} 
          resizeMode="contain" 
        />
      </View>

      {/* RIGHT SECTION (Thumbnails) */}
      <View style={[
          isMobile ? styles.mobileBottomNav : styles.desktopRightSection,
          isTablet && styles.tabletRightSection
      ]}>
        {products.map((product) => (
          <TouchableOpacity 
            key={product.id} 
            onPress={() => setSelectedProduct(product)}
            style={[
              isMobile ? styles.mobileTab : styles.desktopProductItem, 
              selectedProduct.id === product.id && (isMobile ? styles.activeTab : styles.desktopActiveItem),
              isTablet && styles.tabletProductItem
            ]}
          >
            {!isMobile && (
              <View style={styles.desktopItemContent}>
                <Text style={[styles.desktopThumbText, isTablet && styles.tabletThumbText]} numberOfLines={2}>
                    {product.name}
                </Text>
                <View style={[
                    styles.circleContainer,
                    selectedProduct.id === product.id && styles.desktopActiveCircle,
                    isTablet && styles.tabletCircle
                ]}>
                  <Image source={{ uri: product.image }} style={styles.thumbImg} resizeMode="contain" />
                </View>
              </View>
            )}

            {isMobile && (
              <>
                <View style={[styles.circleContainer, { width: 70, height: 70, borderRadius: 35 }]}>
                  <Image source={{ uri: product.image }} style={styles.thumbImg} resizeMode="contain" />
                </View>
                <Text style={styles.mobileThumbText} numberOfLines={2}>{product.name}</Text>
              </>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    backgroundColor: '#D6D1B3', 
    flexDirection: 'row',
  },
  
  // --- DESKTOP STYLES ---
  desktopMainWrapper: {
    width: '100%',
    minHeight: 600,
    paddingVertical: 30,
    flexDirection: 'row',
    alignItems: 'center',
  },
  desktopLeftSection: { flex: 1, paddingLeft: '15%',  },
  desktopCenterSection: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  desktopRightSection: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'flex-end', 
    paddingRight: '15%', 
    gap: 4 // DECREASED GAP between product items
  },
  productName: { fontSize: 64, fontWeight: '600', color: '#02225d', marginBottom: 5, lineHeight: 64 },
  desktopBilonaText: { fontSize: 28, fontWeight: '500', color: '#02225d', marginBottom: 20 },
  desktopOrganicText: { fontSize: 18, color: '#02225d', marginBottom: 20 },
  desktopMainImg: { width: '90%', height: '70%', minHeight: 450 },
  desktopProductItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 5, // TIGHTENED vertical space
    paddingHorizontal: 15, 
    borderRadius: 60, 
    minWidth: 260 
  },
  desktopItemContent: { flexDirection: 'row', alignItems: 'center', gap: 15, width: '100%', justifyContent: 'flex-end' },
  desktopThumbText: { fontSize: 14, fontWeight: '600', color: '#02225d', textAlign: 'right', flex: 1 },
  desktopActiveItem: { backgroundColor: 'rgba(255, 255, 255, 0.45)', borderColor:'#ffff', borderWidth: 1 },

  // --- INFO DISPLAY (Vertical like image) ---
  infoContainer: { 
    marginTop: 30,
    flexDirection: 'column', 
  },
  infoBox: { 
    borderLeftWidth: 3, 
    paddingLeft: 15, 
    borderLeftColor: '#000',
  },
  desktopInfoBox: {
    marginBottom: 35, // Vertical spacing between info sets
  },
  infoNumber: { 
    fontSize: 37, // Large bold numbers
    fontWeight: '400', 
    color: '#000', 
    lineHeight: 30 
  },
  infoLabel: { 
    fontSize: 21, 
    color: '#000', 
    marginTop: 4,
    fontWeight: '500'
  },

  // --- MOBILE STYLES ---
  mobileMainWrapper: { flexDirection: 'column', minHeight: 650, paddingTop: 20, paddingBottom: 30 },
  mobileHeader: { width: '100%', paddingHorizontal: 15, paddingTop: 10 },
  mobileInfoRow: { 
    flexDirection: 'row', 
    alignItems: 'flex-start',
    marginTop: 20,
    paddingHorizontal: 10
  },
  mobileInfoBox: { 
    borderLeftWidth: 2,
    marginBottom: 0, 
    marginRight: 18, 
    paddingLeft: 8,
  },
  mobileInfoNumber: { fontSize: 24, lineHeight: 24 },
  mobileInfoLabel: { fontSize: 14, color: '#333', marginTop: 2 },
  mobileImageArea: { height: 280, alignItems: 'center', justifyContent: 'center' },
  mobileBottomNav: { width: '100%', flexDirection: 'row', justifyContent: 'space-around', marginTop: 'auto' },
  fixedTextHeight: { minHeight: 90, justifyContent: 'flex-end' },
  mobileNameText: { fontSize: 36, lineHeight: 40, fontWeight: '900', color: '#02225d' },
  mobileTitleText: { fontSize: 18, color: '#02225d' },
  mobileMainImg: { width: 200, height: 240 },
  mobileTab: { alignItems: 'center', width: '23%' },
  activeTab: { backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 20 },
  mobileThumbText: { fontSize: 10, textAlign: 'center', fontWeight: '700', color: '#02225d', marginTop: 4 },

  // --- TABLET ---
  tabletLeftSection: { paddingLeft: '5%' },
  tabletRightSection: { paddingRight: '5%' },
  tabletNameText: { fontSize: 42, lineHeight: 48 },
  tabletProductItem: { minWidth: 200 },
  tabletCircle: { width: 70, height: 70 },

  // --- SHARED ---
  circleContainer: {  
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#FFF', 
    justifyContent: 'center', alignItems: 'center', elevation: 4
  },
  thumbImg: { width: '60%', height: '60%' },
});