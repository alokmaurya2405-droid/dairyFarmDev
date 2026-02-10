import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

export default function Footer() {
  const { width } = useWindowDimensions();
  const router = useRouter();
  
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1200;
  const isDesktop = width >= 1200;

  // Function to handle all internal navigation
  const navigateTo = (path) => {
    router.push(path);
  };

  return (
    <View style={styles.mainContainer}>
      <View style={[
        styles.footer, 
        isTablet && styles.footerTablet, 
        isMobile && styles.footerMobile
      ]}>

        {/* TOP ROW */}
        <View style={[styles.topRow, (isMobile || isTablet) && styles.topRowMobile]}>
          <Image source={require('../../assets/images/logo.png')} style={styles.logo} />

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="map-pin" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>
              Jetalpur Pirana Rd, Ahmedabad,{'\n'}Giramtha, Gujarat 382425
            </Text>
          </View>

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="phone" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>Call us:{'\n'}7567018165</Text>
          </View>

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="mail" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>
              Email us:{'\n'}connectwithus@sootheorganics.in
            </Text>
          </View>
        </View>

        <View style={styles.horizontalDivider} />

        <View style={[
            styles.linksRow, 
            isTablet && styles.linksRowTablet, 
            isMobile && styles.linksRowMobile
        ]}>

          {/* THE COMPANY */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>THE COMPANY</Text>
            
            <TouchableOpacity onPress={() => navigateTo('/')}><Text style={styles.link}>Home</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/products')}><Text style={styles.link}>Products</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/WalletScreen')}><Text style={styles.link}>Wallets</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/ContactUs')}><Text style={styles.link}>Contact Us</Text></TouchableOpacity>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* OUR PRODUCTS */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>OUR PRODUCTS</Text>
            
            <TouchableOpacity onPress={() => navigateTo('/product/60')}><Text style={styles.link}>Wheat</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/product/62')}><Text style={styles.link}>Tomato</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/product/61')}><Text style={styles.link}>Krishna Kamod Rice</Text></TouchableOpacity>
            
            {/* Added both Milk variants you requested */}
           
            <TouchableOpacity onPress={() => navigateTo('/product/57')}><Text style={styles.link}>A2 Gir Cow Milk </Text></TouchableOpacity>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* QUICK LINKS */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>QUICK LINKS</Text>
            <TouchableOpacity onPress={() => navigateTo('/Inquirypage')}><Text style={styles.link}>Inquiry</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/terms')}><Text style={styles.link}>Terms and Conditions</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/PrivacyPolicy')}><Text style={styles.link}>Privacy Policy</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => navigateTo('/RefundPolicyScreen')}><Text style={styles.link}>Refund Policy</Text></TouchableOpacity>
             <TouchableOpacity onPress={() => navigateTo('/DeliveryPolicy')}><Text style={styles.link}>Delivery Policy</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => navigateTo('/ShippingPolicy')}><Text style={styles.link}>Shipping Policy</Text></TouchableOpacity>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* FOLLOW US */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>FOLLOW US</Text>
            <TouchableOpacity style={styles.socialItem}><Feather name="facebook" size={20} color="#9aa8c7" /><Text style={styles.socialText}>Facebook</Text></TouchableOpacity>
            <TouchableOpacity style={styles.socialItem}><Feather name="instagram" size={20} color="#9aa8c7" /><Text style={styles.socialText}>Instagram</Text></TouchableOpacity>
            <TouchableOpacity style={styles.socialItem}><Feather name="youtube" size={20} color="#9aa8c7" /><Text style={styles.socialText}>YouTube</Text></TouchableOpacity>
          </View>
        </View>
      </View>

      {/* BOTTOM BAR */}
      <View style={[styles.bottomBar, isMobile && styles.bottomBarMobile]}>
        <Text style={[styles.bottomText, isMobile && styles.centerText]}>© 2023, All Rights Reserved By Bhavana Organic Dairy Farms</Text>
        <Text style={[styles.bottomText, isMobile && styles.centerText]}>Developed by Alakmalak Technologies</Text>
      </View>
    </View>
  );
}

// ... styles remain the same as your previous snippet
const styles = StyleSheet.create({
    // ... Keep all your existing styles exactly the same ...
    mainContainer: { width: '100%' },
    footer: {
      backgroundColor: '#02225d',
      paddingHorizontal: 300,
      paddingRight: 420,
      paddingTop: 90,
      paddingBottom: 110,
      minHeight: 480,
    },
    footerTablet: { paddingHorizontal: 50, paddingRight: 50, paddingTop: 70, paddingBottom: 70 },
    footerMobile: { paddingHorizontal: 20, paddingRight: 20, paddingTop: 60, paddingBottom: 60 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 60 },
    topRowMobile: { flexDirection: 'column', alignItems: 'center', marginBottom: 40, gap: 45 },
    logo: { width: 100, height: 100, resizeMode: 'contain' },
    infoItem: { flexDirection: 'row', alignItems: 'center', gap: 12, maxWidth: 260 },
    infoItemMobile: { flexDirection: 'column', alignItems: 'center', maxWidth: '100%' },
    infoText: { color: '#b7c2dd', fontSize: 16, lineHeight: 20 },
    horizontalDivider: { height: 1, backgroundColor: '#ffffff20', marginVertical: 60 },
    linksRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
    linksRowTablet: { flexWrap: 'wrap', gap: 40 },
    linksRowMobile: { flexDirection: 'column', alignItems: 'center', gap: 40 },
    column: { minWidth: 200, paddingTop: 10 },
    columnMobile: { alignItems: 'center', minWidth: 0, width: '100%' },
    heading: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 18 },
    link: { color: '#9aa8c7', fontSize: 16, marginBottom: 14 },
    verticalDivider: { width: 1, backgroundColor: '#ffffff20', marginHorizontal: 40 },
    socialItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    socialText: { color: '#9aa8c7', fontSize: 16 },
    bottomBar: { backgroundColor: '#c9c6ab', paddingVertical: 22, paddingHorizontal: 80, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    bottomBarMobile: { flexDirection: 'column', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 25 },
    bottomText: { fontSize: 14, color: '#000' },
    centerText: { textAlign: 'center' },
});