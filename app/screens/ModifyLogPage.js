import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from 'react-native';

import { useAuth } from "../../context/AuthContext";
import ProtectedRoute from '../components/ProtectedRoute';
import SootheHeader from '../components/SootheHeader';

function ModifyLogContent() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchModifyLogs = useCallback(async () => {
    if (!user?.customer_id) return;

    setLoading(true);
    try {
      const response = await fetch('https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/subscription.modifylog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: user.customer_id }),
      });
      
      const json = await response.json();
      if (json.status === 1) {
        setLogs(json.data || []);
      }
    } catch (error) {
      console.error('Error fetching modify logs:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchModifyLogs();
  }, [fetchModifyLogs]);

  const renderLogCard = (item, index) => (
    <View key={index} style={styles.logCard}>
      <Text style={styles.productName}>{item.product_name}</Text>
      <Text style={styles.detailText}>{item.option_name} X {item.quantity}</Text>
      <Text style={styles.dateLabel}>Modify on: {item.modify_date}</Text>
      <Text style={styles.dateLabel}>Created on: {item.created_date}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#002366" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SootheHeader />
      
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Modify Logs</Text>
        </View>

        {logs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No modification logs found.</Text>
          </View>
        ) : (
          logs.map((log, index) => renderLogCard(log, index))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function ModifyLogPage() {
  return (
    <ProtectedRoute>
      <ModifyLogContent />
    </ProtectedRoute>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  scrollContainer: { 
    padding: '5%', 
    width: '100%', 
    maxWidth: 1000, 
    alignSelf: 'center' 
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    gap: 20
  },
  backBtn: {
    padding: 8,
  },
  backText: {
    color: '#002366',
    fontWeight: '700',
    fontSize: 16
  },
  title: { 
    fontSize: 32, 
    fontWeight: '700', 
    color: '#000' 
  },
  logCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 24,
    marginBottom: 20,
    // Shadow for Web/iOS/Android
    ...Platform.select({
      web: { boxShadow: '0px 2px 10px rgba(0,0,0,0.05)' },
      android: { elevation: 2 },
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }
    })
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 6
  },
  detailText: {
    fontSize: 15,
    color: '#666',
    marginBottom: 10
  },
  dateLabel: {
    fontSize: 14,
    color: '#999',
    marginTop: 2
  },
  emptyContainer: {
    padding: 100,
    alignItems: 'center'
  },
  emptyText: {
    color: '#999',
    fontSize: 16
  }
});