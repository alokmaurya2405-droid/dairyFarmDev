import { Feather } from '@expo/vector-icons';
import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

export default function Footer() {
  const { width } = useWindowDimensions();
  
  // Responsive Breakpoints
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1200;
  const isDesktop = width >= 1200;

  return (
    <View style={styles.mainContainer}>
      {/* MAIN FOOTER */}
      <View style={[
        styles.footer, 
        isTablet && styles.footerTablet, 
        isMobile && styles.footerMobile
      ]}>

        {/* TOP ROW */}
        <View style={[styles.topRow, (isMobile || isTablet) && styles.topRowMobile]}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
          />

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="map-pin" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>
              Jetalpur Pirana Rd, Ahmedabad,{'\n'}
              Giramtha, Gujarat 382425
            </Text>
          </View>

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="phone" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>
              Call us:{'\n'}
              7567018165
            </Text>
          </View>

          <View style={[styles.infoItem, isMobile && styles.infoItemMobile]}>
            <Feather name="mail" size={36} color="#fff" />
            <Text style={[styles.infoText, isMobile && styles.centerText]}>
              Email us:{'\n'}
              connectwithus@sootheorganics.in
            </Text>
          </View>
        </View>

        {/* DIVIDER */}
        <View style={styles.horizontalDivider} />

        {/* LINKS ROW */}
        <View style={[
            styles.linksRow, 
            isTablet && styles.linksRowTablet, 
            isMobile && styles.linksRowMobile
        ]}>

          {/* THE COMPANY */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>THE COMPANY</Text>
            <Text style={styles.link}>Home</Text>
            <Text style={styles.link}>Products</Text>
            <Text style={styles.link}>Wallets</Text>
            <Text style={styles.link}>Contact Us</Text>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* OUR PRODUCTS */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>OUR PRODUCTS</Text>
            <Text style={styles.link}>Wheat</Text>
            <Text style={styles.link}>Tomato</Text>
            <Text style={styles.link}>Krishna Kamod Rice</Text>
            <Text style={styles.link}>A2 Gir Cow Milk</Text>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* QUICK LINKS */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>QUICK LINKS</Text>
            <Text style={styles.link}>Inquiry</Text>
            <Text style={styles.link}>Terms and Conditions</Text>
            <Text style={styles.link}>Privacy Policy</Text>
            <Text style={styles.link}>Refund Policy</Text>
          </View>

          {isDesktop && <View style={styles.verticalDivider} />}

          {/* FOLLOW US */}
          <View style={[styles.column, (isMobile || isTablet) && styles.columnMobile]}>
            <Text style={styles.heading}>FOLLOW US</Text>
            <View style={[styles.socialItem, isMobile && { justifyContent: 'center' }]}>
              <Feather name="facebook" size={25} color="#9aa8c7" />
              <Text style={styles.socialText}>Facebook</Text>
            </View>
            <View style={[styles.socialItem, isMobile && { justifyContent: 'center' }]}>
              <Feather name="instagram" size={25} color="#9aa8c7" />
              <Text style={styles.socialText}>Instagram</Text>
            </View>
            <View style={[styles.socialItem, isMobile && { justifyContent: 'center' }]}>
              <Feather name="youtube" size={25} color="#9aa8c7" />
              <Text style={styles.socialText}>YouTube</Text>
            </View>
          </View>
        </View>
      </View>

      {/* BOTTOM BAR */}
      <View style={[styles.bottomBar, isMobile && styles.bottomBarMobile]}>
        <Text style={[styles.bottomText, isMobile && styles.centerText]}>
          © 2023, All Rights Reserved By Bhavana Organic Dairy Farms
        </Text>
        <Text style={[styles.bottomText, isMobile && styles.centerText]}>
          Developed by Alakmalak Technologies
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    width: '100%',
  },
  /* ---------- DESKTOP (RESTORED TO ORIGINAL) ---------- */
  footer: {
    backgroundColor: '#02225d',
    paddingHorizontal: 300,
    paddingRight: 420,
    paddingTop: 90,
    paddingBottom: 110,
    minHeight: 480,
  },
  /* ---------- TABLET ---------- */
  footerTablet: {
    paddingHorizontal: 50,
    paddingRight: 50,
    paddingTop: 70,
    paddingBottom: 70,
    minHeight: 0,
  },
  /* ---------- MOBILE (FIXED FOR 540x720, 412x912 etc) ---------- */
  footerMobile: {
    paddingHorizontal: 20,
    paddingRight: 20,
    paddingTop: 60,
    paddingBottom: 60,
    minHeight: 0, // Removes the push-down effect on small screens
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 60,
  },
  topRowMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 40,
    gap: 45,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    maxWidth: 260,
  },
  infoItemMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    maxWidth: '100%',
  },
  infoText: {
    color: '#b7c2dd',
    fontSize: 16,
    lineHeight: 20,
  },
  horizontalDivider: {
    height: 1,
    backgroundColor: '#ffffff20',
    marginVertical: 60,
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  linksRowTablet: {
    flexWrap: 'wrap',
    gap: 40,
  },
  linksRowMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 40,
  },
  column: {
    minWidth: 200,
    paddingTop: 10,
  },
  columnMobile: {
    alignItems: 'center',
    minWidth: 0,
    width: '100%',
  },
  heading: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 18,
  },
  link: {
    color: '#9aa8c7',
    fontSize: 16,
    marginBottom: 14,
  },
  verticalDivider: {
    width: 1,
    backgroundColor: '#ffffff20',
    marginHorizontal: 40,
  },
  socialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  socialText: {
    color: '#9aa8c7',
    fontSize: 16,
  },
  bottomBar: {
    backgroundColor: '#c9c6ab',
    paddingVertical: 22,
    paddingHorizontal: 80,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomBarMobile: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 25,
  },
  bottomText: {
    fontSize: 14,
    color: '#000',
  },
  centerText: {
    textAlign: 'center',
  },
});