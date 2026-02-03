import { useEffect, useState } from 'react'; // Added hooks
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

import LogoLoader from '../app/components/LogoLoader'; // Ensure path is correct
import SootheHeader from '../app/components/SootheHeader';

const NAVY = "#001B44";
const BEIGE_LIGHT = "#F1F0E2";

export default function ContactUs() {
  const { width, height } = useWindowDimensions();
  const [loading, setLoading] = useState(true); // Added loading state

  // Simulate loading effect (you can replace this with your API call logic)
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500); 
    return () => clearTimeout(timer);
  }, []);
  
  // Define responsive breakpoints
  const isDesktop = width >= 952;
  const isTablet = width >= 768 && width < 952;
  const isMobile = width < 768;
  const isLargeTablet = width >= 900 && width < 952;
  const isSmallTablet = width >= 768 && width < 900;

  return (
    <View style={styles.screen}>
      {/* 1. Loader overlay - Screen stays blank/loader-focused while loading */}
      <LogoLoader visible={loading} message="loading..." />

      {/* 2. Main content - Header is now inside ScrollView to make it scrollable */}
      {!loading && (
        <ScrollView 
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.scrollContainer, 
            { 
              paddingBottom: isMobile ? 40 : isTablet ? 30 : 20,
              paddingTop: isMobile ? 10 : isTablet ? 15 : 20,
            }
          ]} 
          showsVerticalScrollIndicator={false}
        >
          {/* Header placed here so it scrolls up with the content */}
          <SootheHeader />

          <View style={[
            styles.mainCard, 
            { 
              width: isDesktop ? 952 : isTablet ? '90%' : '92%',
              height: isDesktop ? 571 : isTablet ? 500 : 'auto',
              flexDirection: isDesktop ? 'row' : isTablet ? 'row' : 'column',
              marginTop: isMobile ? 10 : isTablet ? 15 : 20,
              borderRadius: isMobile ? 25 : isTablet ? 30 : 35,
            }
          ]}>
            
            {/* LEFT SIDE - Product Showcase (Blue Part) */}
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
                      isMobile && { width: 30, height: 30 },
                      isTablet && { width: 35, height: 35 }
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

              {/* Show image on desktop and tablet */}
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
                paddingTop: isMobile ? 25 : isTablet ? 30 : 40,
                paddingBottom: isMobile ? 25 : isTablet ? 30 : 40,
              }
            ]}>
              <View style={styles.formContainer}>
                <Text style={[
                  styles.label, 
                  isMobile && { fontSize: 14 },
                  isTablet && { fontSize: 15 }
                ]}>
                  Name
                </Text>
                <TextInput
                  style={[
                    styles.input, 
                    { 
                      width: isDesktop ? 371 : '100%', 
                      height: isMobile ? 42 : isTablet ? 45 : 47, 
                      fontSize: isMobile ? 13 : isTablet ? 14 : 14 
                    }
                  ]}
                  placeholder="Enter Name"
                  placeholderTextColor="#A9A9A9"
                />

                <Text style={[
                  styles.label, 
                  isMobile && { fontSize: 14 },
                  isTablet && { fontSize: 15 }
                ]}>
                  Description
                </Text>
                <TextInput
                  style={[
                    styles.input, 
                    { 
                      width: isDesktop ? 371 : '100%', 
                      height: isMobile ? 80 : isTablet ? 90 : 100, 
                      textAlignVertical: 'top',
                      fontSize: isMobile ? 13 : isTablet ? 14 : 14 
                    }
                  ]}
                  placeholder="Enter description"
                  placeholderTextColor="#A9A9A9"
                  multiline
                />

                <Text style={[
                  styles.label, 
                  isMobile && { fontSize: 14 },
                  isTablet && { fontSize: 15 }
                ]}>
                  Email ID
                </Text>
                <TextInput
                  style={[
                    styles.input, 
                    { 
                      width: isDesktop ? 371 : '100%', 
                      height: isMobile ? 42 : isTablet ? 45 : 47,
                      fontSize: isMobile ? 13 : isTablet ? 14 : 14 
                    }
                  ]}
                  placeholder="Enter Email address"
                  placeholderTextColor="#A9A9A9"
                  keyboardType="email-address"
                />

                <Text style={[
                  styles.label, 
                  isMobile && { fontSize: 14 },
                  isTablet && { fontSize: 15 }
                ]}>
                  Phone No
                </Text>
                <TextInput
                  style={[
                    styles.input, 
                    { 
                      width: isDesktop ? 371 : '100%', 
                      height: isMobile ? 42 : isTablet ? 45 : 47,
                      fontSize: isMobile ? 13 : isTablet ? 14 : 14 
                    }
                  ]}
                  placeholder="Enter Phone No"
                  placeholderTextColor="#A9A9A9"
                  keyboardType="phone-pad"
                />

                <TouchableOpacity style={[
                  styles.submitBtn, 
                  { 
                    width: isDesktop ? 371 : '100%', 
                    height: isMobile ? 45 : isTablet ? 46 : 47,
                    marginTop: isMobile ? 10 : isTablet ? 12 : 10 
                  }
                ]}>
                  <Text style={[
                    styles.submitText, 
                    isMobile && { fontSize: 15 },
                    isTablet && { fontSize: 15 }
                  ]}>
                    SUBMIT
                  </Text>
                </TouchableOpacity>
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
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: -20 // Slightly reduced from 30 to allow header to sit naturally
  },
  mainCard: { 
    backgroundColor: '#fff',
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#000000',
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
    color: '#000000',
    marginBottom: 6,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#9A9A9A',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  submitBtn: {
    backgroundColor: '#02225D',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});