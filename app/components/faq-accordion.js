import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import LogoLoader from "../components/LogoLoader"; // Ensure the path matches your file structure
import SootheHeader from "../components/SootheHeader";

export default function FAQAccordionScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < 992;

  const [faqs, setFaqs] = useState([]);
  const [activeTab, setActiveTab] = useState("FAQ Accordion");
  const [openIndex, setOpenIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  const tabs = [
    { name: "FAQ Accordion", id: "18" },
    { name: "new test", id: "19" }
  ];

  /* ================= UTILS ================= */
  
  // Handles PHP warnings before JSON as per your requirements
  const parseSafeJson = (text) => {
    try {
      const jsonStart = text.indexOf('{');
      if (jsonStart === -1) return null;
      const cleanJson = text.substring(jsonStart);
      return JSON.parse(cleanJson);
    } catch (e) {
      return null;
    }
  };

  const decodeAndStripHtml = (html) =>
    html
      ?.replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ")
      .replace(/<[^>]+>/g, "")
      .trim();

  /* ================= FETCHING ================= */
  
  useEffect(() => {
    const currentTab = tabs.find(t => t.name === activeTab);
    fetchFaqs(currentTab.id);
  }, [activeTab]);

  const fetchFaqs = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/faq.getfaq",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ faq_id: id }),
        }
      );

      const rawText = await response.text();
      const result = parseSafeJson(rawText);

      if (result?.success === 1 && Array.isArray(result.data)) {
        setFaqs(result.data);
      }
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <LogoLoader visible={loading} message="Loading" />
      
      <View style={[styles.mainWrapper, loading && styles.pageBlurred]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header now spans 100% width because parent scrollContent has no horizontal padding */}
          <SootheHeader />
          
          <View style={styles.centerContainer}>
            <Text style={styles.heading}>Frequently Asked Questions</Text>

            <View style={[styles.layout, { flexDirection: isMobile ? "column" : "row" }]}>
              
              {/* LEFT MENU */}
              <View style={[styles.left, isMobile && styles.full]}>
                {tabs.map((tab) => (
                  <Pressable
                    key={tab.id}
                    style={styles.leftItem}
                    onPress={() => {
                      if (activeTab !== tab.name) {
                        setActiveTab(tab.name);
                        setOpenIndex(null);
                      }
                    }}
                  >
                    <Text style={[styles.leftText, activeTab === tab.name && styles.leftActive]}>
                      {tab.name}
                    </Text>
                    <ChevronRight size={18} color={activeTab === tab.name ? "#003087" : "#666"} />
                  </Pressable>
                ))}
              </View>

              {/* RIGHT ACCORDION */}
              <View style={[styles.right, isMobile && styles.full]}>
                {faqs.map((item, index) => {
                  const isOpen = openIndex === index;
                  const isLast = index === faqs.length - 1;

                  return (
                    <View 
                      key={item.question_id} 
                      style={[styles.accordionRow, !isLast && styles.borderBottom]}
                    >
                      <Pressable
                        style={styles.accordionHeader}
                        onPress={() => setOpenIndex(isOpen ? null : index)}
                      >
                        <Text style={[styles.question, isOpen && styles.questionActive]}>
                          {item.title}
                        </Text>
                        {isOpen ? (
                          <ChevronUp size={22} color="#000" strokeWidth={2} />
                        ) : (
                          <ChevronDown size={22} color="#000" strokeWidth={2} />
                        )}
                      </Pressable>

                      {isOpen && (
                        <View style={styles.answerContainer}>
                          <Text style={styles.answer}>
                            {decodeAndStripHtml(item.description)}
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#fff",
    flex: 1,
  },
  mainWrapper: {
    flex: 1,
  },
  pageBlurred: {
    opacity: 0.3,
  },
  scrollContent: {
    paddingBottom: 100,
    // Removed paddingTop and paddingHorizontal to allow Header to be full width
  },
  centerContainer: {
    width: "100%",
    maxWidth: 1200, 
    alignSelf: "center",
    // Moved padding here so the FAQ content is centered but Header stays full width
    paddingHorizontal: "5%",
    marginTop: 60,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 50,
    color: "#000",
  },
  layout: {
    alignItems: "flex-start",
  },
  left: {
    width: 260,
    marginRight: 60,
  },
  leftItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },
  leftText: {
    fontSize: 15,
    color: "#333",
  },
  leftActive: {
    color: "#003087",
    fontWeight: "bold",
  },
  right: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#dcdcdc",
    borderRadius: 12,
    backgroundColor: "#fff",
    overflow: "hidden", 
    minHeight: 300,
  },
  accordionRow: {
    paddingHorizontal: 25,
    paddingVertical: 22,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderColor: "#eeeeee",
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  question: {
    fontSize: 15,
    fontWeight: "400",
    color: "#000",
    flex: 1,
  },
  questionActive: {
    fontWeight: "bold",
  },
  answerContainer: {
    marginTop: 15,
  },
  answer: {
    fontSize: 14,
    lineHeight: 22,
    color: "#444",
  },
  full: {
    width: "100%",
    marginRight: 0,
    marginBottom: 40,
  },
});