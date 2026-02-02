import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

const NAVY = "#001B44";
const BEIGE_LIGHT = "#F1F0E2";

export default function ContactUs() {
  const { width } = useWindowDimensions();
  
  // Responsive thresholds
  const isDesktop = width >= 952;
  const isMobile = width < 768;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={[
          styles.mainCard, 
          { 
            width: isDesktop ? 952 : '92%',
            height: isDesktop ? 571 : 'auto',
            flexDirection: isDesktop ? 'row' : 'column'
          }
        ]}>
          
          {/* LEFT SIDE - Product Showcase */}
          <View style={[styles.leftSide, { width: isDesktop ? '50%' : '100%', minHeight: isMobile ? 300 : 'auto' }]}>
            
            <View style={styles.leftOverlay}>
              <View style={styles.iconCircle}>
                 <Image 
                    source={require('../assets/images/personadd.png')} 
                    style={styles.userIcon}
                 />
              </View>
              <Text style={styles.contactTitle}>Conatct Us</Text>
            </View>

            {/* Product Image: Made smaller and anchored to bottom */}
            <Image 
              source={require('../assets/images/welcome-card.png')} 
              style={styles.bgImage}
              resizeMode="contain" 
            />
          </View>

          {/* RIGHT SIDE - Form */}
          <View style={[styles.rightSide, { width: isDesktop ? '50%' : '100%' }]}>
            <View style={styles.formContainer}>
              
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={[styles.input, { width: isDesktop ? 371 : '100%', height: 47 }]}
                placeholder="Enter Name"
                placeholderTextColor="#A9A9A9"
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, { width: isDesktop ? 371 : '100%', height: 100, textAlignVertical: 'top' }]}
                placeholder="Enter description"
                placeholderTextColor="#A9A9A9"
                multiline
              />

              <Text style={styles.label}>Email ID</Text>
              <TextInput
                style={[styles.input, { width: isDesktop ? 371 : '100%', height: 47 }]}
                placeholder="Enter Email address"
                placeholderTextColor="#A9A9A9"
                keyboardType="email-address"
              />

              <Text style={styles.label}>Phone No</Text>
              <TextInput
                style={[styles.input, { width: isDesktop ? 371 : '100%', height: 47 }]}
                placeholder="Enter Phone No"
                placeholderTextColor="#A9A9A9"
                keyboardType="phone-pad"
              />

              <TouchableOpacity style={[styles.submitBtn, { width: isDesktop ? 371 : '100%', height: 47 }]}>
                <Text style={styles.submitText}>SUBMIT</Text>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 35,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    ...Platform.select({
      web: { boxShadow: '0px 10px 40px rgba(0,0,0,0.06)' },
      default: { elevation: 4 }
    })
  },
  leftSide: {
    backgroundColor: NAVY,
    position: 'relative',
    justifyContent: 'space-between', // Pushes title to top and image to bottom
  },
  bgImage: {
    width: '90%',     // Slightly smaller width to not touch edges
    height: '60%',    // Reduced height to make it "little small"
    alignSelf: 'center',
    marginBottom: 0,
    position: 'absolute',
    bottom: 10,       // Small gap from the very bottom edge
  },
  leftOverlay: {
    padding: 40,
    zIndex: 2,
  },
  iconCircle: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: BEIGE_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userIcon: {
    width: 28,
    height: 28,
  },
  contactTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: '#fff',
  },
  rightSide: {
    padding: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    alignItems: 'flex-start',
  },
  label: {
    fontSize: 15,
    color: '#333',
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#C0C0C0',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 18,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  submitBtn: {
    backgroundColor: NAVY,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});