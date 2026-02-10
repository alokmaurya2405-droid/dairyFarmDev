import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';

import LogoLoader from '../app/components/LogoLoader'; 
import SootheHeader from '../app/components/SootheHeader';

const NAVY = "#001B44";
const BEIGE_LIGHT = "#F1F0E2";

export default function ContactUs() {
  const { width } = useWindowDimensions();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500); 
    return () => clearTimeout(timer);
  }, []);
  
  const isDesktop = width >= 952;
  const isTablet = width >= 768 && width < 952;
  const isMobile = width < 768;

  return (
    <View style={styles.screen}>
      <LogoLoader visible={loading} message="loading..." />

      {!loading && (
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
        >
          {/* Header at the top of the scroll flow */}
          <SootheHeader />

          {/* CARD WRAPPER: Handles the centering and the GAP from header */}
          <View style={[
            styles.cardWrapper, 
            { marginTop: isMobile ? 40 : 60 } // INCREASED GAP HERE
          ]}>
            <View style={[
              styles.mainCard, 
              { 
                width: isDesktop ? 952 : isTablet ? '90%' : '92%',
                minHeight: isDesktop ? 571 : isTablet ? 500 : 'auto',
                flexDirection: isDesktop ? 'row' : isTablet ? 'row' : 'column',
                borderRadius: isMobile ? 25 : isTablet ? 30 : 35,
              }
            ]}>
              
              {/* LEFT SIDE - Product Showcase */}
              <View style={[
                styles.leftSide, 
                { 
                  width: isDesktop ? '50%' : isTablet ? '45%' : '100%', 
                  minHeight: isMobile ? 120 : isTablet ? 250 : 300,
                  padding: isMobile ? 15 : isTablet ? 25 : 0,
                  paddingTop: isMobile ? 10 : isTablet ? 30 : 0,
                  justifyContent: isMobile ? 'center' : isTablet ? 'flex-start' : 'space-between',
                  borderTopRightRadius: isTablet ? 30 : 0,
                  borderBottomRightRadius: isTablet ? 30 : 0,
                }
              ]}>
                <View style={[
                  styles.leftOverlay,
                  isMobile && { 
                    padding: 10, 
                    flexDirection: 'row',
                    alignItems: 'center' 
                  },
                  isTablet && { 
                    padding: 30,
                    paddingTop: 20,
                  }
                ]}>
                  <View style={[
                    styles.iconCircle,
                    isMobile && { 
                      marginBottom: 0, 
                      marginRight: 16,
                      width: 45, 
                      height: 45 
                    },
                    isTablet && {
                      width: 55,
                      height: 55,
                      marginBottom: 20,
                    }
                  ]}>
                    <Image 
                      source={require('../assets/images/personadd.png')} 
                      style={[
                        styles.userIcon,
                        isMobile && { width: 42, height: 42 },
                        isTablet && { width: 42, height: 42 }
                      ]}
                    />
                  </View>
                  <Text style={[
                    styles.contactTitle,
                    isMobile && { fontSize: 20, marginTop: 0 },
                    isTablet && { fontSize: 28, marginTop: 10 }
                  ]}>
                    Contact Us
                  </Text>
                </View>

                {!isMobile && (
                  <Image 
                    source={require('../assets/images/welcome-card.png')} 
                    style={[
                      styles.bgImage,
                      isTablet && { 
                        width: '85%',
                        height: '50%',
                        bottom: 20,
                      }
                    ]}
                    resizeMode="contain" 
                  />
                )}
              </View>

              {/* RIGHT SIDE - Form */}
              <View style={[
                styles.rightSide, 
                { 
                  width: isDesktop ? '50%' : isTablet ? '55%' : '100%',
                  padding: isMobile ? 20 : isTablet ? 30 : 40,
                }
              ]}>
                <View style={styles.formContainer}>
                  <Text style={styles.label}>Name</Text>
                  <TextInput
                    style={[styles.input, { height: isMobile ? 42 : 47 }]}
                    placeholder="Enter Name"
                    placeholderTextColor="#A9A9A9"
                  />

                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={[styles.input, { height: isMobile ? 80 : 100, textAlignVertical: 'top' }]}
                    placeholder="Enter description"
                    placeholderTextColor="#A9A9A9"
                    multiline
                  />

                  <Text style={styles.label}>Email ID</Text>
                  <TextInput
                    style={[styles.input, { height: isMobile ? 42 : 47 }]}
                    placeholder="Enter Email address"
                    placeholderTextColor="#A9A9A9"
                    keyboardType="email-address"
                  />

                  <Text style={styles.label}>Phone No</Text>
                  <TextInput
                    style={[styles.input, { height: isMobile ? 42 : 47 }]}
                    placeholder="Enter Phone No"
                    placeholderTextColor="#A9A9A9"
                    keyboardType="phone-pad"
                  />

                  <TouchableOpacity style={styles.submitBtn}>
                    <Text style={styles.submitText}>SUBMIT</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  cardWrapper: {
    width: '100%',
    alignItems: 'center', // Centers the card while letting header stay full width
  },
  mainCard: { 
    backgroundColor: '#fff',
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  leftSide: {
    backgroundColor: '#02225D',
    position: 'relative',
  },
  bgImage: {
    width: '90%',
    height: '60%',
    alignSelf: 'center',
    position: 'absolute',
    bottom: 10,
  },
  leftOverlay: {
    padding: 40,
    zIndex: 2,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: BEIGE_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userIcon: {
    width: 32,
    height: 32,
  },
  contactTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#fff',
  },
  rightSide: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  label: {
    fontSize: 16,
    color: '#000',
    marginBottom: 6,
    fontWeight: '500',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#9A9A9A',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#fff',
    fontSize: 14,
  },
  submitBtn: {
    width: '100%',
    height: 47,
    backgroundColor: '#02225D',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});