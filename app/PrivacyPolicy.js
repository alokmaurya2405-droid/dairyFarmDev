import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    useWindowDimensions,
    View,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import SootheHeader from '../app/components/SootheHeader';

export default function PrivacyPolicy() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);

  // Helper to decode HTML entities like &lt; into <
  const decodeHtml = (str) => {
    if (!str) return '';
    return str
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, '&');
  };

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

  useEffect(() => {
    fetchPrivacyData();
  }, []);

  const fetchPrivacyData = async () => {
    try {
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/information&id=3"
      );
      const textResponse = await response.text();
      const cleanJson = parseSafeJson(textResponse);

      // Accessing the nested 'data' object from your provided JSON
      if (cleanJson && cleanJson.data && cleanJson.data.description) {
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
    },
    h1: {
      fontSize: 28,
      fontWeight: '400',
      color: '#000',
      marginBottom: 20,
      textAlign: 'left',
    },
    h2: {
      fontSize: 21,
      fontWeight: '400',
      color: '#000',
      marginTop: 25,
      marginBottom: 10,
      textAlign: 'left',
    },
    p: {
      fontSize: 18,
      lineHeight: 24,
      color: '#333',
      marginBottom: 15,
      textAlign: 'left',
    },
    ul: {
      marginLeft: 20,
      marginBottom: 15,
    },
    li: {
      fontSize: 18,
      lineHeight: 24,
      color: '#333',
      marginBottom: 8,
      textAlign: 'left',
    },
    blockquote: {
      marginVertical: 10,
      paddingLeft: 15,
      borderLeftWidth: 0,
      textAlign: 'left',
    }
  };

  const getContentWidth = () => {
    if (isDesktop) return 900;
    if (isTablet) return width * 0.8;
    return width * 0.85;
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#02225D" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SootheHeader />
      <ScrollView 
        contentContainerStyle={[
          styles.scroll, 
          { 
            paddingHorizontal: isMobile ? 35 : isTablet ? 60 : 100,
            alignItems: 'center',
          }
        ]}
        showsHorizontalScrollIndicator={false}
      >
        <View style={[
          styles.container, 
          { 
            width: getContentWidth(),
            marginLeft: isDesktop ? -300 : isTablet ? -25 : -15, // 👈 slight left shift
          }
        ]}>
          {htmlContent ? (
            <RenderHtml
              contentWidth={getContentWidth()}
              source={{ html: `<div style="text-align: left;">${htmlContent}</div>` }}
              tagsStyles={tagsStyles}
              baseStyle={{ textAlign: 'left' }}
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  scroll: { 
    flexGrow: 1,
    paddingVertical: 40,
  },
  container: { 
    paddingBottom: 40,
  },
});
