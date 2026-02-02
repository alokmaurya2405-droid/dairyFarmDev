import { ScrollView } from 'react-native';
import WebProductsScreen from './components/WebProductsScreen';

export default function Products() {
  return (
    <ScrollView style={{ flex: 1 }}>
      <WebProductsScreen />
    </ScrollView>
  );
}
