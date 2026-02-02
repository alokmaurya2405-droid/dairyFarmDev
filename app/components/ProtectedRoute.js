import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    // If loading is finished and no user is found, redirect to signin
    if (!isLoading && !user) {
      router.replace('/signin');
    }
  }, [isLoading, user, router]);

  // Show a clean loader while checking auth state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#062A63" />
      </View>
    );
  }

  // Double check user and customer_id validity
  if (!user || !user.customer_id || user.customer_id === "undefined") {
    return null; // The useEffect above will trigger the redirect
  }

  return children;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});