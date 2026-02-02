import {
  CalendarDays,
  Leaf,
  Milk,
  Thermometer,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const BASE_URL =
  'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore';

export default function ProductProcessUI() {
  const { width } = useWindowDimensions();

  // BREAKPOINTS
  const isMobile = width < 768;
  const isMedium = width >= 768 && width < 1200;
  const isLarge = width >= 1200;

  const [milkImage, setMilkImage] = useState(null);

  useEffect(() => {
    fetchMilkImage();
  }, []);

  const fetchMilkImage = async () => {
    try {
      const res = await fetch(
        `${BASE_URL}/product.featured&currency=INR`
      );
      const json = await res.json();
      if (json?.data?.length) {
        const milk = json.data.find((p) =>
          p.name?.toLowerCase().includes('milk')
        );
        setMilkImage(milk?.image);
      }
    } catch {}
  };

  /* ================= MOBILE & MEDIUM ================= */

  if (isMobile || isMedium) {
    return (
      <View
        style={
          isMedium
            ? styles.mediumMainWrapper
            : styles.mobileMainWrapper
        }
      >
        <View style={styles.mobileContainer}>
          <View style={styles.mobileRow}>
            <OvalLetter letter="S" mobile isMedium={isMedium} />
            <OvalFeature
              icon={Milk}
              title="Raw"
              subtitle="Milk"
              mobile
              isMedium={isMedium}
            />
          </View>

          <View style={styles.mobileRow}>
            <OvalLetter letter="O" mobile isMedium={isMedium} />
            <OvalFeature
              icon={Thermometer}
              title="Heating Temp"
              subtitle="< 80°C"
              mobile
              isMedium={isMedium}
            />
          </View>

          <View style={styles.mobileRow}>
            <OvalLetter letter="H" mobile isMedium={isMedium} />
            <Bottle image={milkImage} mobile isMedium={isMedium} />
          </View>

          <View style={styles.mobileRow}>
            <OvalLetter letter="O" mobile isMedium={isMedium} />
            <OvalFeature
              icon={CalendarDays}
              title="6 hours"
              subtitle="Shelf Life"
              mobile
              isMedium={isMedium}
            />
          </View>

          <View style={styles.mobileRow}>
            <OvalLetter letter="T" mobile isMedium={isMedium} />
            <OvalFeature
              icon={Leaf}
              title="Fresh"
              subtitle="& Natural"
              mobile
              isMedium={isMedium}
            />
          </View>

          <View style={styles.mobileRow}>
            <OvalLetter letter="E" mobile isMedium={isMedium} />
          </View>
        </View>
      </View>
    );
  }

  /* ================= DESKTOP ================= */

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.desktopContent}
      horizontal={false}
    >
      <View style={styles.row}>
        <OvalLetter letter="S" />
        <OvalFeature up icon={Milk} title="Raw" subtitle="Milk" />
        <OvalLetter letter="O" />
        <OvalFeature
          up
          icon={Thermometer}
          title="Heating Temperature"
          subtitle="Less than 80°C"
        />
        <OvalLetter letter="O" />
        <Bottle image={milkImage} />
      </View>

      <View style={styles.row}>
        <Bottle image={milkImage} up />
        <OvalLetter letter="T" />
        <OvalFeature
          up
          icon={CalendarDays}
          title="6 hours"
          subtitle="Shelf Life"
        />
        <OvalLetter letter="H" />
        <OvalFeature up icon={Leaf} title="Fresh" subtitle="& Natural" />
        <OvalLetter letter="E" />
      </View>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

const OvalLetter = ({ letter, up, mobile, isMedium }) => (
  <View
    style={[
      mobile ? styles.mobileLetterOval : styles.letterOval,
      isMedium && styles.mediumLetterOval,
      up && !mobile && styles.up,
    ]}
  >
    <Text
      style={[
        mobile ? styles.mobileLetter : styles.letter,
        isMedium && styles.mediumLetter,
      ]}
    >
      {letter}
    </Text>
  </View>
);

const OvalFeature = ({
  icon: Icon,
  title,
  subtitle,
  up,
  mobile,
  isMedium,
}) => (
  <View
    style={[
      mobile ? styles.mobileFeatureOval : styles.featureOval,
      isMedium && styles.mediumFeatureOval,
      up && !mobile && styles.up,
    ]}
  >
    <View
      style={[
        mobile ? styles.mobileIconCircle : styles.iconCircle,
        isMedium && styles.mediumIconCircle,
      ]}
    >
      <Icon size={mobile ? (isMedium ? 24 : 16) : 28} color="#fff" />
    </View>
    <Text
      style={[
        mobile
          ? styles.mobileFeatureTitle
          : styles.featureTitle,
        isMedium && styles.mediumFeatureTitle,
      ]}
      numberOfLines={1}
    >
      {title}
    </Text>
    <Text
      style={[
        mobile
          ? styles.mobileFeatureSubtitle
          : styles.featureSubtitle,
        isMedium && styles.mediumFeatureSubtitle,
      ]}
      numberOfLines={1}
    >
      {subtitle}
    </Text>
  </View>
);

const Bottle = ({ image, up, mobile, isMedium }) => (
  <View
    style={[
      mobile ? styles.mobileBottleWrap : styles.bottleWrap,
      isMedium && styles.mediumBottleWrap,
      up && !mobile && styles.up,
    ]}
  >
    {image && (
      <Image
        source={{ uri: image }}
        style={[
          mobile ? styles.mobileBottle : styles.bottle,
          isMedium && styles.mediumBottle,
        ]}
        resizeMode="contain"
      />
    )}
  </View>
);

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    paddingVertical: 110,
  },

  /* ✅ ADDED – PREVENT DESKTOP OVERFLOW */
  desktopContent: {
    alignItems: 'center',
  },

  /* DESKTOP */
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    maxWidth: 1200,
    width: '100%',
    marginBottom: 100,
  },
  up: { transform: [{ translateY: -120 }] },
  letterOval: {
    width: 240,
    height: 360,
    borderRadius: 160,
    borderWidth: 2,
    borderColor: '#d8d2b8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    fontSize: 200,
    fontWeight: '800',
    color: '#d6d1b3',
  },
  featureOval: {
    width: 240,
    height: 360,
    borderRadius: 170,
    backgroundColor: '#f4f1e3',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 80,
    backgroundColor: '#0a1f44',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  featureTitle: {
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
  },
  featureSubtitle: {
    fontSize: 24,
    marginTop: 6,
    fontWeight: '500',
    textAlign: 'center',
  },
  bottleWrap: {
    width: 160,
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ✅ FIXED – IMAGE NO LONGER CAUSES OVERFLOW */
  bottle: {
    width: '100%',
    height: '100%',
  },

  /* MEDIUM */
  mediumMainWrapper: {
    backgroundColor: '#fff',
    width: '100%',
    paddingVertical: 50,
  },
  mediumLetterOval: {
    width: 180,
    height: 230,
    borderRadius: 90,
  },
  mediumLetter: { fontSize: 120 },
  mediumFeatureOval: {
    width: 180,
    height: 230,
    borderRadius: 90,
  },
  mediumIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  mediumFeatureTitle: { fontSize: 18 },
  mediumFeatureSubtitle: { fontSize: 18 },
  mediumBottleWrap: {
    width: 120,
    height: 230,
  },
  mediumBottle: {
    width: '100%',
    height: '100%',
  },

  /* MOBILE */
  mobileMainWrapper: {
    backgroundColor: '#fff',
    width: '100%',
    paddingVertical: 20,
  },
  mobileContainer: {
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  mobileRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  mobileLetterOval: {
    width: 90,
    height: 110,
    borderRadius: 55,
    borderWidth: 1.5,
    borderColor: '#d8d2b8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileLetter: {
    fontSize: 60,
    fontWeight: '800',
    color: '#d6d1b3',
  },
  mobileFeatureOval: {
    width: 90,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#f4f1e3',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  mobileIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0a1f44',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  mobileFeatureTitle: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    color: '#333',
  },
  mobileFeatureSubtitle: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
    color: '#666',
  },
  mobileBottleWrap: {
    width: 60,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mobileBottle: {
    width: '150%',
    height: '150%',
  },
});
