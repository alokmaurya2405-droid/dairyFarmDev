import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

export default function LatestStoriesScreen({ productId = 57 }) {
  const { width } = useWindowDimensions();
   const router = useRouter();
  const isMobile = width < 768;

  const [storyData, setStoryData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStory();
  }, [productId]);

  const fetchStory = async () => {
    try {
      const res = await fetch(
        `https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/product.getProductStories&product_id=${productId}`
      );
      const json = await res.json();

      if (json.success === 1 && json.data?.length > 0) {
        const item = json.data[0];
        const html = (item.story || '')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&');

        setStoryData({
          date: item.date_added?.split(' ')[0],
          image: item.image,
          sections: parseHtml(html),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const parseHtml = (html) => {
    return [...html.matchAll(/<p[^>]*>(.*?)<\/p>/gi)]
      .map(m => m[1].replace(/<[^>]*>/g, '').trim())
      .filter(Boolean)
      .map(text => ({
        text,
        isHeading: text.endsWith(':') || text.length < 50,
      }));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#02225d" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, isMobile && styles.titleMobile]}>
          Latest Stories
        </Text>
        <Text style={styles.subtitle}>
From Farm to Table, Stories of Purity and Passion: Experience the Essence of Freshness with Every Sip!         </Text>
        <Text style={styles.subtitle}>
Join Us on a Journey of Taste and Tradition, Where Every Bottle Holds the Promise of Wholesome         </Text>
        <Text style={styles.subtitle}>
          Goodness and Nourishment for the Soul.
        </Text>
      </View>

      {/* CONTENT ROW */}
      <View style={[styles.contentRow, isMobile && styles.contentRowMobile]}>
        
        {/* TEXT COLUMN */}
        <View style={styles.textColumn}>
          <Text style={styles.date}>{storyData?.date}</Text>
          {storyData?.sections.map((item, i) => (
            <Text
              key={i}
              style={[
                styles.paragraph,
                item.isHeading && styles.headingText,
              ]}
            >
              {item.text}
            </Text>
          ))}
        </View>

        {/* IMAGE COLUMN - Fixed with defined width */}
        <View style={[styles.imageColumn, isMobile && styles.imageColumnMobile]}>
          <View style={styles.imageCard}>
            {storyData?.image && (
              <Image
                source={{ uri: storyData.image }}
                style={styles.image}
                resizeMode="cover"
              />
            )}
          </View>
        </View>
      </View>

      {/* CTA BUTTON */}
      <Pressable
  style={[styles.button, isMobile && styles.mobileButtonStyle]}
  onPress={() => router.push('/stories')}
>
  <Text style={styles.buttonText}>READ MORE BLOGS</Text>
</Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    backgroundColor: '#f4f1e3',
    paddingVertical: 40,
  },
  center: {
    paddingVertical: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 48,
    fontWeight: '500',
    marginBottom: 12,
    color: '#02225d',
    textAlign: 'center'
  },
  titleMobile: {
    fontSize: 32,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  contentRow: {
    flexDirection: 'row',
    paddingHorizontal: '10%',
    gap: 40,
    alignItems: 'flex-start', // Keeps columns from stretching vertically
  },
  contentRowMobile: {
    flexDirection: 'column-reverse',
    paddingHorizontal: 20,
    gap: 20,
  },
  textColumn: {
    flex: 2,
  },
  date: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#555',
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 16,
    color: '#333',
  },
  headingText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#02225d'
  },
  imageColumn: {
    width: '35%', // Desktop specific width
    alignItems: 'center',
  },
  imageColumnMobile: {
    width: '100%', // Mobile takes full width
  },
  imageCard: {
    width: '100%',
    aspectRatio: 1.3, // Defines height based on width
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#ddd',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  button: {
    alignSelf: 'center',
    backgroundColor: '#02225d',
    paddingVertical:24,
    paddingHorizontal: 40,
    borderRadius: 14,
    marginTop: 40,
    marginBottom: 20
  },
  mobileButtonStyle: {
    width: '90%',
    marginTop: 30,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    letterSpacing: 1.2,
    textAlign: 'center'
  },
});