import React, { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const BASE_URL = 'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore';

export default function ProductProcessUI() {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const isTablet = width >= 600 && width < 1024;

  const assets = {
    fresh: require("../../assets/images/icon_no_white_halo.png"),
    temp: require("../../assets/images/tempreature.png"),
    calendar: require("../../assets/images/calendar_transparent.png"),
    rawMilk: require("../../assets/images/building_transparent.png"),
    S: require("../../assets/images/S_transparent.png"),
    O: require("../../assets/images/O_transparent.png"),
    T: require("../../assets/images/T_transparent.png"),
    H: require("../../assets/images/H_transparent.png"),
    E: require("../../assets/images/E_transparent.png"),
  };

  const [milkImage, setMilkImage] = useState(null);

  useEffect(() => {
    fetchMilkImage();
  }, []);

  const fetchMilkImage = async () => {
    try {
      const res = await fetch(`${BASE_URL}/product.featured&currency=INR`);
      const json = await res.json();
      if (json?.data?.length) {
        const milk = json.data.find((p) => p.name?.toLowerCase().includes('milk'));
        setMilkImage(milk?.image);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  // 1. MOBILE VIEW (Single Column)
  if (isMobile) {
    return (
      <ScrollView style={styles.mobileMainWrapper} contentContainerStyle={styles.mobileContainer}>
        <OvalFeature imageSource={assets.rawMilk} title="Raw" subtitle="Milk" isMobile largeIcon />
        <OvalFeature imageSource={assets.temp} title="Heating Temperature" subtitle="Less than 80°C" isMobile />
        <OvalFeature imageSource={assets.calendar} title="6 hours" subtitle="Shelf Life" isMobile />
        <OvalFeature imageSource={assets.fresh} title="Fresh" subtitle="& Natural" isMobile largeIcon />
      </ScrollView>
    );
  }

  // 2. TABLET VIEW (2x2 Grid)
  if (isTablet) {
    return (
      <View style={styles.tabletMainWrapper}>
        <View style={styles.tabletRow}>
          <OvalFeature imageSource={assets.rawMilk} title="Raw" subtitle="Milk" isTablet largeIcon />
          <OvalFeature imageSource={assets.temp} title="Heating Temperature" subtitle="Less than 80°C" isTablet />
        </View>
        <View style={styles.tabletRow}>
          <OvalFeature imageSource={assets.calendar} title="6 hours" subtitle="Shelf Life" isTablet />
          <OvalFeature imageSource={assets.fresh} title="Fresh" subtitle="& Natural" isTablet largeIcon />
        </View>
      </View>
    );
  }

  // 3. DESKTOP VIEW (Zigzag Layout)
  return (
    <View style={styles.container}>
      {/* ROW 1 */}
      <View style={styles.row}>
        <OvalLetter letterImage={assets.S} style={styles.posLowLetter} />
        <OvalFeature 
          imageSource={assets.rawMilk} 
          title="Raw" 
          subtitle="Milk" 
          style={styles.posHighFeature} 
          largeIcon // Increased height for this icon
        />
        <OvalLetter letterImage={assets.O} style={styles.posLowLetter} />
        <OvalFeature 
          imageSource={assets.temp} 
          title="Heating Temperature" 
          subtitle="Less than 80°C" 
          style={styles.posHighFeature} 
        />
        <OvalLetter letterImage={assets.H} style={styles.posLowLetter} />
        <Bottle image={milkImage} style={styles.posHighBottle} />
      </View>

      {/* ROW 2 */}
      <View style={[styles.row, { marginTop: -40 }]}>
        <Bottle image={milkImage} style={styles.posLowBottle} />
        <OvalLetter letterImage={assets.O} style={styles.posHighLetter} />
        <OvalFeature 
          imageSource={assets.calendar} 
          title="6 hours" 
          subtitle="Shelf Life" 
          style={styles.posLowFeature} 
        />
        <OvalLetter letterImage={assets.T} style={styles.posHighLetter} />
        <OvalFeature 
          imageSource={assets.fresh} 
          title="Fresh" 
          subtitle="& Natural" 
          style={styles.posLowFeature} 
          largeIcon // Increased height for this icon
        />
        <OvalLetter letterImage={assets.E} style={styles.posHighLetter} />
      </View>
    </View>
  );
}

/* ================= COMPONENTS ================= */

const OvalLetter = ({ letterImage, style }) => (
  <View style={[styles.letterOval, style]}>
    <Image source={letterImage} style={styles.imgLetter} resizeMode="contain" />
  </View>
);

const OvalFeature = ({ imageSource, title, subtitle, style, isMobile, isTablet, largeIcon }) => (
  <View style={[
    styles.featureOval, 
    style, 
    isMobile && styles.mobileOval, 
    isTablet && styles.tabletOval
  ]}>
    <View style={styles.iconCircle}>
      <Image 
        source={imageSource} 
        style={[styles.iconImg, largeIcon && { height: 60, width: '85%' }]} 
        resizeMode="contain" 
      />
    </View>
    <Text style={styles.featureTitle}>{title}</Text>
    <Text style={styles.featureSubtitle}>{subtitle}</Text>
  </View>
);

const Bottle = ({ image, style }) => (
  <View style={[styles.bottleWrap, style]}>
    {image && <Image source={{ uri: image }} style={styles.imgBottle} resizeMode="contain" />}
  </View>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', height: 1100, justifyContent: 'center', alignItems: 'center', width: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  
  posHighFeature: { transform: [{ translateY: -100 }] },
  posLowFeature: { transform: [{ translateY: 100 }] },
  posHighLetter: { transform: [{ translateY: -60 }] },
  posLowLetter: { transform: [{ translateY: 60 }] },
  posHighBottle: { transform: [{ translateY: -80 }] },
  posLowBottle: { transform: [{ translateY: 80 }] },

  letterOval: {
    height: 350, width: 264, borderRadius: 130,
    borderWidth: 1, borderColor: '#C7C4A5', backgroundColor: '#FFFFFF',
    marginHorizontal: 15, justifyContent: 'center', alignItems: 'center',
  },
  imgLetter: { width: '80%', height: '80%' },

  featureOval: {
    height: 350, width: 264, borderRadius: 132,
    borderWidth: 1, borderColor: '#C7C4A5', backgroundColor: '#F4F1E2',
    marginHorizontal: 15, justifyContent: 'center', alignItems: 'center', padding: 20,
  },
  iconCircle: {
    height: 75, width: 75, borderRadius: 38,
    backgroundColor: '#02225D', justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  iconImg: { width: '70%', height: 40 }, // Default size for other icons

  bottleWrap: { height: 480, width: 160, marginHorizontal: 18, overflow: 'visible', justifyContent: 'center', alignItems: 'center' },
  imgBottle: { width: '180%', height: 480, position: 'absolute', bottom: -50 },

  featureTitle: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: '#000' },
  featureSubtitle: { fontSize: 22, textAlign: 'center', color: '#000', fontWeight:'700' },

  tabletMainWrapper: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', padding: 20 },
  tabletRow: { flexDirection: 'row', marginBottom: 20 },
  tabletOval: { height: 220, width: 320, borderRadius: 110, marginHorizontal: 10 },

  mobileMainWrapper: { flex: 1, backgroundColor: '#fff' },
  mobileContainer: { alignItems: 'center', paddingVertical: 40 },
  mobileOval: { height: 200, width: '90%', borderRadius: 100, marginBottom: 20 },
});