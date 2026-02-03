import { useCallback, useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions
} from 'react-native';

// Standard Components
import LogoLoader from "../components/LogoLoader";
import SootheHeader from "../components/SootheHeader";

export default function TermsAndConditions() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTerms = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        'https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/information&id=2'
      );
      const responseText = await response.text();
      
      // Stripping potential PHP warnings before parsing JSON
      const jsonStart = responseText.indexOf('{');
      if (jsonStart !== -1) {
        const cleanJson = JSON.parse(responseText.substring(jsonStart));
        setContent(cleanJson.data || cleanJson);
      }
    } catch (e) {
      console.error("Terms Fetch Error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Cleans the encoded HTML and adds significant gaps
   * between paragraphs to match the requested UI.
   */
  const cleanContent = (html) => {
    if (!html) return "";
    return html
      .replace(/&lt;p&gt;/g, '')
      // Replaces closing paragraph tags with three newlines for a distinct gap
      .replace(/&lt;\/p&gt;/g, '\n\n\n') 
      .replace(/&amp;/g, '&')
      .replace(/\\r\\n/g, '\n')
      .replace(/\r\n/g, '\n')
      .replace(/<[^>]*>?/gm, ''); 
  };

  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  return (
    <SafeAreaView style={styles.container}>
      <LogoLoader visible={loading} message="Loading..." />
      
      {/* Fixed Header */}
      <SootheHeader />

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        
        <View style={[styles.contentWrapper, { width: isDesktop ? '80%' : '92%' }]}>
          
          <Text style={styles.pageHeading}>Terms of Use</Text>

          {content?.description ? (
            <Text style={styles.descriptionText}>
              {cleanContent(content.description)}
            </Text>
          ) : (
            !loading && <Text style={styles.emptyText}>No content available.</Text>
          )}

          {/* Contact Support section as seen in the API response */}
          <View style={styles.footerContact}>
            <Text style={styles.contactText}>
              For further assistance, contact us at +91 84909 98538 or via the Sootheorganics app.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    // Increased paddingTop to move content down from the header
    paddingTop: 70, 
    paddingBottom: 80,
    paddingHorizontal: 20,
    alignItems: 'flex-start',
  },
  contentWrapper: {
    maxWidth: 1100, 
    alignSelf: 'center',
  },
  pageHeading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginBottom: 35,
    fontFamily: 'DMSans-Regular', // Consistent font family
  },
  descriptionText: {
    fontSize: 16,
    // High line height for gaps within multi-line content
    lineHeight: 32, 
    color: '#333333',
    textAlign: 'left',
    fontFamily: 'DMSans-Regular', // Applied as requested
    letterSpacing: 0.2,
  },
  footerContact: {
    marginTop: 60,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  contactText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 22,
    fontFamily: 'DMSans-Regular',
    fontStyle: 'italic',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999999',
    marginTop: 50,
    fontFamily: 'DMSans-Regular',
  }
});