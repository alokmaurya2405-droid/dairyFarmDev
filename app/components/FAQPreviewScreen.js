import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

export default function FAQPreviewScreen() {
  const [faqs, setFaqs] = useState([]);
  const [activeFAQ, setActiveFAQ] = useState(null);
  const router = useRouter();
  const { width } = useWindowDimensions();

  // Define device sizes
  const isMobile = width < 768;

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    try {
      const response = await fetch(
        "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/faq.getfaq",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ faq_id: "18" }),
        }
      );
      const result = await response.json();
      if (result?.success === 1 && Array.isArray(result.data)) {
        setFaqs(result.data);
      }
    } catch (error) {
      console.error("FAQ fetch error:", error);
    }
  };

  const decodeAndStripHtml = (html) => {
    if (!html) return "";
    return html
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#039;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ")
      .replace(/<[^>]+>/g, "")
      .trim();
  };

  return (
    <>
      <View style={styles.container}>
        <Text style={[styles.title, isMobile && { fontSize: 32 }]}>
          Things you wanted to know
        </Text>

        <Text style={styles.subtitle}>
          Welcome to soothe organics, where every drop tells a story of care, quality, and commitment. Here are a few things you might want to know about us.


        </Text>

        <View style={styles.pillWrapper}>
          {faqs.map((item) => (
            <Pressable
              key={item.question_id}
              // Dynamically adjust width for mobile vs desktop
              style={[styles.pill, isMobile && { width: '100%' }]}
              onPress={() =>
                setActiveFAQ({
                  question: item.title,
                  answer: decodeAndStripHtml(item.description),
                })
              }
            >
              <View style={styles.qIcon}>
                <Text style={styles.qIconText}>?</Text>
              </View>

              <Text style={styles.pillText} numberOfLines={2}>
                {item.title}
              </Text>
              
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.readMoreBtn}
          onPress={() => router.push("/components/faq-accordion")}
        >
          <Text style={styles.readMoreText}>READ MORE FAQS</Text>
        </Pressable>
      </View>

      {/* Modal remains the same */}
      {activeFAQ && (
        <Modal transparent animationType="fade">
          <View style={styles.overlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>{activeFAQ.question}</Text>
              <ScrollView><Text style={styles.modalBody}>{activeFAQ.answer}</Text></ScrollView>
              <Pressable style={styles.modalBtn} onPress={() => setActiveFAQ(null)}>
                <Text style={styles.modalBtnText}>OK, GOT IT</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  /* ================= CONTAINER ================= */

  container: {
    paddingVertical: 70,
    paddingHorizontal: 24,
    alignItems: "center",
    backgroundColor: "#fff",
  },

  /* ================= TITLES ================= */

  title: {
    fontSize: 52,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
    color: "#000",
  },

  subtitle: {
    maxWidth: 650,
    textAlign: "center",
    fontSize: 17,
    lineHeight: 24,
    color: "#444",
    marginBottom: 44,
  },

  /* ================= FAQ PILLS ================= */

  pillWrapper: {
    width: "100%",
    maxWidth: 1100,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 14,
    marginBottom: 44,
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#cfcfcf",
    borderRadius: 50,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    minWidth: 240,
  },

  /* ================= ICON ================= */

  qIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#d6d1b3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  qIconText: {
    fontWeight: "700",
    color: "#02225d",
    fontSize: 13,
  },

  /* ================= TEXT ================= */

  pillText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
    flex: 1,
    flexShrink: 1,
  },

  arrow: {
    fontSize: 20,
    marginLeft: 10,
    color: "#888",
  },

  /* ================= READ MORE ================= */

  readMoreBtn: {
    backgroundColor: "#02225d",
    paddingVertical: 16,
    paddingHorizontal: 34,
    borderRadius: 12,
  },

  readMoreText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.6,
  },

  /* ================= MODAL ================= */

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    maxWidth: 520,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },

  modalBody: {
    fontSize: 14,
    lineHeight: 22,
    color: "#333",
  },

  modalBtn: {
    marginTop: 22,
    backgroundColor: "#02225d",
    paddingVertical: 12,
    paddingHorizontal: 26,
    borderRadius: 10,
    alignSelf: "center",
  },

  modalBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
});
