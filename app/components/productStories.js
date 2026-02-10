import { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native';

// Import your header component
import LogoLoader from "../components/LogoLoader"; 
import SootheHeader from './SootheHeader'; 

const STORY_URL =
  'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/product.getProductStories&product_id=';

export default function ProductStories() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await fetch(STORY_URL);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setStories(json.data);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setLoading(false);
    }
  };
 
  const renderStoryContent = (html) => {
    if (!html) return null;

    const decoded = html
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');

    return decoded.split(/<\/p>|<br\s*\/?>/).map((p, i) => {
      const isHeader = p.includes('<strong>');
      const text = p.replace(/<[^>]*>?/gm, '').trim();
      if (!text) return null;

      return (
        <Text key={i} style={isHeader ? styles.storyHeader : styles.storyBody}>
          {text}
        </Text>
      );
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LogoLoader visible={loading} message="Loading Stories..." />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, loading && { opacity: 0.3 }]}
      >
        {/* Header now at the very top (0 padding) */}
        <SootheHeader />

        {/* Content starts below the header with its own padding */}
        <View style={[styles.mainContentWrapper, { paddingHorizontal: isMobile ? 15 : 40 }]}>
          {stories.map((item, index) => (
            <View key={index} style={styles.storyBlock}>
              <View
                style={[
                  styles.rowContainer,
                  isMobile && styles.mobileRow,
                ]}
              >
                {/* DATE */}
                <View
                  style={[
                    styles.dateCol,
                    isMobile && styles.mobileDateCol,
                  ]}
                >
                  <Text style={styles.dateText}>
                    {item.date || '05-09-2025'}
                  </Text>
                </View>

                {/* TEXT */}
                <View
                  style={[
                    styles.textCol,
                    isMobile && styles.mobileTextCol,
                  ]}
                >
                  {renderStoryContent(item.story)}
                </View>

                {/* IMAGE */}
                <View
                  style={[
                    styles.imageCol,
                    isMobile && styles.mobileImageCol,
                  ]}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.mainImage}
                    resizeMode="cover"
                  />
                </View>
              </View>

              {index !== stories.length - 1 && (
                <View style={styles.lineDivider} />
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    // FIXED: Changed from 60 to 0 so SootheHeader touches the top
    paddingVertical: 0, 
  },
  mainContentWrapper: {
    width: '100%',
    alignItems: 'center',
    // Added padding here instead so the cards have space but the header doesn't
    paddingVertical: 60, 
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyBlock: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 40, 
  },
  rowContainer: {
    flexDirection: 'row',
    width: '90%',
    maxWidth: 1200,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  mobileRow: {
    flexDirection: 'column',
  },
  dateCol: {
    width: '15%',
  },
  textCol: {
    width: '50%',
    paddingHorizontal: 10,
  },
  imageCol: {
    width: '30%',
    alignItems: 'flex-end',
  },
  mobileDateCol: {
    width: '100%',
    marginBottom: 10,
  },
  mobileTextCol: {
    width: '100%',
    paddingHorizontal: 0,
  },
  mobileImageCol: {
    width: '100%',
    marginTop: 20,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 15,
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  storyHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginTop: 10,
    marginBottom: 10,
  },
  storyBody: {
    fontSize: 16,
    color: '#333',
    lineHeight: 26,
    marginBottom: 15,
    textAlign: 'left',
  },
  mainImage: {
    width: '100%',
    aspectRatio: 1.5,
    borderRadius: 24,
  },
  lineDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    width: '90%',
    marginTop: 40,
  },
});