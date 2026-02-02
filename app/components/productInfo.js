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
          proteinLabel: item.name?.toLowerCase().includes('milk') ? 'Protein (g)' : 'mg Omega 6',         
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

        {/* INFO ROW - Optimized for visibility on small devices */}
        <View style={[styles.infoContainer, isMobile && styles.mobileInfoRow]}>
          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox]}>
            <Text 
              style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]} 
              numberOfLines={1} 
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {selectedProduct.weight}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]}  adjustsFontSizeToFit>{selectedProduct.unit}</Text>
          </View>

          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox]}>
            <Text 
              style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]} 
              numberOfLines={1} 
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {selectedProduct.fat}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]} numberOfLines={1} adjustsFontSizeToFit>Fat Content</Text>
          </View>

          <View style={[styles.infoBox, isMobile && styles.mobileInfoBox]}>
            <Text 
              style={[styles.infoNumber, isMobile && styles.mobileInfoNumber]} 
              numberOfLines={1} 
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {selectedProduct.protein}
            </Text>
            <Text style={[styles.infoLabel, isMobile && styles.mobileInfoLabel]} numberOfLines={2} adjustsFontSizeToFit>{selectedProduct.proteinLabel}</Text>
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
                    isMobile && { width: 70, height: 70, borderRadius: 35 },
                    selectedProduct.id === product.id && styles.desktopActiveCircle,
                    isTablet && styles.tabletCircle
                ]}>
                  <Image source={{ uri: product.image }} style={styles.thumbImg} resizeMode="contain" />
                </View>
              </View>
            )}

            {isMobile && (
              <>
                <View style={[
                  styles.circleContainer,
                  { width: 70, height: 70, borderRadius: 35 }
                ]}>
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
    minHeight: 700,
    paddingVertical: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
  desktopLeftSection: { flex: 1, paddingLeft: '15%' },
  desktopCenterSection: { flex: 1.2, justifyContent: 'center', alignItems: 'center' },
  desktopRightSection: { flex: 1, justifyContent: 'center', alignItems: 'flex-end', paddingRight: '15%', gap: 20 },
  productName: { fontSize: 70, fontWeight: '600', color: '#02225d', marginBottom: 5, lineHeight: 70 },
  desktopBilonaText: { fontSize: 32, fontWeight: '500', color: '#02225d', marginBottom: 30 },
  desktopOrganicText: { fontSize: 20, color: '#02225d', marginBottom: 20 },
  desktopMainImg: { width: '100%', height: '60%', minHeight: 400 },
  desktopProductItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 60, minWidth: 280 },
  desktopItemContent: { flexDirection: 'row', alignItems: 'center', gap: 15, width: '100%', justifyContent: 'flex-end' },
  desktopThumbText: { fontSize: 16, fontWeight: '500', color: '#02225d', textAlign: 'right', flex: 1 },
  desktopActiveItem: { backgroundColor: 'rgba(255, 255, 255, 0.45)', borderColor:'#ffff', borderWidth: 1 },

  // --- MOBILE STYLES (Visibility Optimized) ---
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
  borderLeftColor: '#000',
  paddingLeft: 8,
  marginRight: 18, // space between stat blocks
},

mobileInfoNumber: { 
  fontSize: 24,
  fontWeight: '500',
  color: '#000',
  lineHeight: 24
},

mobileInfoLabel: { 
  fontSize: 14,
  color: '#333',
  marginTop: 2,
  fontWeight: '500'
},

  mobileImageArea: { height: 300, alignItems: 'center', justifyContent: 'center', marginVertical: 10 },
  mobileBottomNav: { width: '100%', flexDirection: 'row', justifyContent: 'space-around', marginTop: 'auto', paddingHorizontal: 10 },
  fixedTextHeight: { minHeight: 90, paddingBottom: 8, justifyContent: 'flex-end' },
  mobileNameText: { fontSize: 42, lineHeight: 46, fontWeight: '900', color: '#02225d' },
  mobileTitleText: { fontSize: 20, color: '#02225d', fontWeight: '700' },
  mobileMainImg: { width: 220, height: 260 },
  mobileTab: { alignItems: 'center', width: '23%', paddingVertical: 8 },
  activeTab: { backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 35 },
  mobileThumbText: { fontSize: 11, textAlign: 'center', fontWeight: '700', color: '#02225d', marginTop: 4 },

  // --- TABLET STYLES ---
  tabletLeftSection: { paddingLeft: '4%' },
  tabletRightSection: { paddingRight: '4%' },
  tabletNameText: { fontSize: 42, lineHeight: 48 },
  tabletProductItem: { minWidth: 200 },
  tabletThumbText: { fontSize: 14 },
  tabletCircle: { width: 60, height: 60 },

  // --- SHARED ELEMENTS ---
  infoContainer: { marginTop: 10 },
  infoBox: { borderLeftWidth: 3, paddingLeft: 12, borderLeftColor: '#000' },
  infoNumber: { fontSize: 36, fontWeight: '500', color: '#000', lineHeight: 42 },
  infoLabel: { fontSize: 15, color: '#333', marginTop: 2 },
  circleContainer: {  
    width: 105, height: 105, borderRadius: 60, backgroundColor: '#FFF', 
    justifyContent: 'center', alignItems: 'center', elevation: 6
  },
  thumbImg: { width: '65%', height: '65%' },
});