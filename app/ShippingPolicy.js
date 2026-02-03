import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import LogoLoader from '../app/components/LogoLoader';
import SootheHeader from '../app/components/SootheHeader';

export default function ShippingPolicy() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');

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
    fetchShippingData();
  }, []);

  const fetchShippingData = async () => {
    try {
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/information&id=8"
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
    body: { textAlign: 'left', color: '#000000' },
    p: { fontSize: 18, lineHeight: 26, color: '#000000', marginBottom: 15 },
    b: { fontWeight: 'bold', fontSize: 18, color: '#000000' },
    br: { height: 8 }
  };

  const getContentWidth = () => {
    if (isDesktop) return 900;
    if (isTablet) return width * 0.8;
    return width * 0.85;
  };

  return (
    <View style={styles.screen}>
      {/* 1. Loader handles overlay. Note: Since Header is now inside ScrollView, 
          the loader will cover the whole screen during fetch. */}
      <LogoLoader visible={loading} message="Loading..." />

      {!loading && (
        <ScrollView 
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {/* 2. Header moved inside ScrollView so it scrolls with content */}
          <SootheHeader />

          <View style={[
            styles.scrollContent, 
            { 
              paddingHorizontal: isMobile ? 35 : isTablet ? 60 : 100,
            }
          ]}>
            <View style={[
              styles.container, 
              { 
                width: getContentWidth(),
                marginLeft: isDesktop ? -300 : isTablet ? -25 : -15,
                marginTop: isMobile ? 20 : isTablet ? 30 : 40,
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
        </ScrollView>
      )}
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
    alignItems: 'center', // Centers the inner container
  },
  container: { 
    paddingBottom: 40,
    minHeight: 1212, 
  },
});