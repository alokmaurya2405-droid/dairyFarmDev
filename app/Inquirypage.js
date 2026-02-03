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

import SootheHeader from '../app/components/SootheHeader';

const NAVY = "#001B44";
const BEIGE_LIGHT = "#F1F0E2";

export default function Inquirypage() {
  const { width } = useWindowDimensions();
  
  const isDesktop = width >= 952;
  const isMobile = width < 768;

  return (
    <View style={styles.screen}>
      <SootheHeader />

      <ScrollView 
        contentContainerStyle={[
          styles.scrollContainer, 
          { paddingBottom: isMobile ? 40 : 20 }
        ]} 
        showsVerticalScrollIndicator={false}
      >
        <View style={[
          styles.mainCard, 
          { 
            width: isDesktop ? 952 : '92%',
            height: isDesktop ? 571 : 'auto',
            flexDirection: isDesktop ? 'row' : 'column',
            marginTop: isMobile ? 10 : 20,
          }
        ]}>
          
          {/* LEFT SIDE - Product Showcase (Blue Part) */}
          <View style={[
            styles.leftSide, 
            { 
              width: isDesktop ? '50%' : '100%', 
              // Reduced minHeight significantly for a "slimmer" blue header on mobile
              minHeight: isMobile ? 120 : 300, 
              padding: isMobile ? 15 : 0,
              justifyContent: isMobile ? 'center' : 'space-between',
            }
          ]}>
            <View style={[
              styles.leftOverlay,
              isMobile && { 
                padding: 10, 
                flexDirection: 'row', // Align icon and text horizontally on mobile
                alignItems: 'center' 
              }
            ]}>
              <View style={[
                styles.iconCircle,
                isMobile && { 
                  marginBottom: 0, 
                  marginRight: 12, // Gap between icon and "Contact Us" text
                  width: 40, 
                  height: 40 
                }
              ]}>
                <Image 
                  source={require('../assets/images/personadd.png')} 
                  style={[
                    styles.userIcon,
                    isMobile && { width: 22, height: 22 }
                  ]}
                />
              </View>
              <Text style={[
                styles.contactTitle,
                isMobile && { fontSize: 20, marginTop: 0 }
              ]}>
                For Inquiry
              </Text>
            </View>

            {!isMobile && (
              <Image 
                source={require('../assets/images/welcome-card.png')} 
                style={styles.bgImage}
                resizeMode="contain" 
              />
            )}
          </View>

          {/* RIGHT SIDE - Form */}
          <View style={[
            styles.rightSide, 
            { 
              width: isDesktop ? '50%' : '100%',
              padding: isMobile ? 20 : 40,
              paddingTop: isMobile ? 25 : 40,
            }
          ]}>
            <View style={styles.formContainer}>
              <Text style={[styles.label, isMobile && { fontSize: 14 }]}>Name</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    width: isDesktop ? 371 : '100%', 
                    height: isMobile ? 42 : 47, 
                    fontSize: isMobile ? 13 : 14 
                  }
                ]}
                placeholder="Enter Name"
                placeholderTextColor="#A9A9A9"
              />

              <Text style={[styles.label, isMobile && { fontSize: 14 }]}>Description</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    width: isDesktop ? 371 : '100%', 
                    height: isMobile ? 80 : 100, 
                    textAlignVertical: 'top',
                    fontSize: isMobile ? 13 : 14 
                  }
                ]}
                placeholder="Enter description"
                placeholderTextColor="#A9A9A9"
                multiline
              />

              <Text style={[styles.label, isMobile && { fontSize: 14 }]}>Email ID</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    width: isDesktop ? 371 : '100%', 
                    height: isMobile ? 42 : 47,
                    fontSize: isMobile ? 13 : 14 
                  }
                ]}
                placeholder="Enter Email address"
                placeholderTextColor="#A9A9A9"
                keyboardType="email-address"
              />

              <Text style={[styles.label, isMobile && { fontSize: 14 }]}>Phone No</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    width: isDesktop ? 371 : '100%', 
                    height: isMobile ? 42 : 47,
                    fontSize: isMobile ? 13 : 14 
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
                  height: isMobile ? 45 : 47,
                  marginTop: 10 
                }
              ]}>
                <Text style={[styles.submitText, isMobile && { fontSize: 15 }]}>SUBMIT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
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
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#000000',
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