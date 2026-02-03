import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import LogoLoader from '../app/components/LogoLoader'; // Ensure the path is correct
import SootheHeader from '../app/components/SootheHeader';

export default function DeliveryPolicy() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');

  // Helper for your specific parseSafeJson requirement (handles PHP warnings)
  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf('{');
      if (jsonStart === -1) return null;
      return JSON.parse(text.substring(jsonStart));
    } catch (e) {
      return null;
    }
  };

  const decodeHtml = (str) => {
    if (!str) return '';
    return str
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&nbsp;/g, ' ');
  };

  useEffect(() => {
    fetchDeliveryData();
  }, []);

  const fetchDeliveryData = async () => {
    try {
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/information&id=4"
      );
      const textResponse = await response.text();
      const cleanJson = parseSafeJson(textResponse);

      if (cleanJson && cleanJson.data) {
        setTitle(cleanJson.data.title);
        setHtmlContent(decodeHtml(cleanJson.data.description));
      }
    } catch (error) {
      console.error("Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const tagsStyles = {
    body: {
      textAlign: 'left',
      color: '#000000',
    },
    p: {
      fontSize: 18,
      lineHeight: 26,
      color: '#000000',
      marginBottom: 15,
      textAlign: 'left',
    },
    b: {
      fontWeight: 'bold',
      fontSize: 18,
      color: '#000000',
    },
    br: {
      height: 8,
    }
  };

  const getContentWidth = () => {
    if (isDesktop) return 900;
    if (isTablet) return width * 0.8;
    return width * 0.85;
  };

  return (
    <View style={styles.screen}>
      {/* Loader handles overlay while fetching */}
      <LogoLoader visible={loading} message="Loading..." />

      <ScrollView 
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header moved inside ScrollView to make it scrollable */}
        <SootheHeader />

        {!loading && (
          <View style={[
            styles.scrollContent, 
            { 
              paddingHorizontal: isMobile ? 35 : isTablet ? 60 : 100,
              alignItems: 'center',
            }
          ]}>
            <View style={[
              styles.container, 
              { 
                width: getContentWidth(),
                marginLeft: isDesktop ? -300 : isTablet ? -25 : -15, 
              }
            ]}>
              {htmlContent ? (
                <RenderHtml
                  contentWidth={getContentWidth()}
                  source={{ html: `<div>${htmlContent}</div>` }}
                  tagsStyles={tagsStyles}
                  baseStyle={{ textAlign: 'left' }}
                />
              ) : null}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  scrollContent: { 
    flexGrow: 1,
    paddingVertical: 40,
  },
  container: { 
    paddingBottom: 40,
    minHeight: 1212, 
  },
});