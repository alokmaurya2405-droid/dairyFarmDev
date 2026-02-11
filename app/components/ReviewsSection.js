import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

export default function ReviewsSection() {
  const { width } = useWindowDimensions();
  const [reviewData, setReviewData] = useState({ rating: 0, count: 0 });

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch('https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/review.getTopReviews');
        const json = await response.json();
        
        if (json.success === 1) {
          // Assuming the API returns average_rating and total_reviews when data is present
          // Since currently 'data' is empty, we default to 0
          setReviewData({
            rating: json.average_rating || 0,
            count: json.total_reviews || 0
          });
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
    };

    fetchReviews();
  }, []);

  // Responsive scaling for the massive "REVIEWS" text
  const dynamicTitleSize = width > 1024 ? 160 : width > 768 ? 100 : width * 0.12;
  
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <Text style={[styles.title, { fontSize: dynamicTitleSize, lineHeight: dynamicTitleSize }]}>
          REVIEWS
        </Text>

        <View style={styles.subTextContainer}>
          <Text style={styles.subText}>
            {reviewData.rating}/5 rating | {reviewData.count} reviews on{' '}
            <Text style={styles.googleG}>G</Text>
            <Text style={styles.googleO}>o</Text>
            <Text style={styles.googleO2}>o</Text>
            <Text style={styles.googleG2}>g</Text>
            <Text style={styles.googleL}>l</Text>
            <Text style={styles.googleE}>e</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  /* OUTER WRAPPER */
  wrapper: {
    backgroundColor: '#d6d1b3',
    // Removed static height: 800
    paddingVertical: '10%', // Uses percentage-based vertical spacing
    minHeight: 900,        // Ensures it doesn't get too small
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },

  /* INNER CONTENT */
  container: {
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },

  title: {
    fontWeight: '900',
    color: '#02225d',
    letterSpacing: 4,
    textAlign: 'center',
  },

  subTextContainer: {
    marginTop: 20,
  },

  subText: {
    fontSize: 18, // Slightly larger for readability
    color: '#02225d',
    textAlign: 'center',
    fontWeight: '500',
  },

  /* GOOGLE COLORS */
  googleG: { color: '#4285F4', fontWeight: 'bold' },
  googleO: { color: '#DB4437', fontWeight: 'bold' },
  googleO2: { color: '#F4B400', fontWeight: 'bold' },
  googleG2: { color: '#4285F4', fontWeight: 'bold' },
  googleL: { color: '#0F9D58', fontWeight: 'bold' },
  googleE: { color: '#DB4437', fontWeight: 'bold' },
});