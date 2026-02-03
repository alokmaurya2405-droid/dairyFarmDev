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

export default function RefundPolicy() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  
  const [htmlContent, setHtmlContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageTitle, setPageTitle] = useState('Refund Policy');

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
    fetchRefundData();
  }, []);

  const fetchRefundData = async () => {
    try {
      // Updated to ID 6 for Refund Policy
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/information&id=6"
      );
      const textResponse = await response.text();
      const cleanJson = parseSafeJson(textResponse);

      if (cleanJson && cleanJson.data) {
        setPageTitle(cleanJson.data.title);
        // Using your decode helper on the description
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
      fontSize: 18, // Ensuring global 18px base
    },
    p: {
      fontSize: 18, // Matches your font-size requirement
      lineHeight: 26,
      color: '#000',
      marginBottom: 15,
      textAlign: 'left',
    },
    br: {
        height: 10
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
            marginLeft: isDesktop ? -300 : isTablet ? -25 : -15, // Your custom left shift
            minHeight: 1212, // From your box requirements
          }
        ]}>
          {htmlContent ? (
            <RenderHtml
              contentWidth={getContentWidth()}
              // Wrapping in a div to ensure global alignment
              source={{ html: `<div style="text-align: left;">${htmlContent}</div>` }}
              tagsStyles={tagsStyles}
              baseStyle={{ textAlign: 'left', fontSize: 18 }}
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