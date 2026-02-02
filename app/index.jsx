import { ScrollView, View } from 'react-native';

import FAQPreviewScreen from './components/FAQPreviewScreen';
import Footer from './components/Footer';
import LatestStoriesScreen from './components/LatestStoriesScreen';
import ProductScreen from './components/productInfo';
import ProductProcessUI from './components/ProductProcessUI';
import ProductsView from './components/productView';
import ReviewsSections from './components/ReviewsSection';
import SootheHeader from './components/SootheHeader';

export default function Index() {
  return (
    <View style={{ flex: 1 }}>
      {/* 🔑 HEADER MUST BE OUTSIDE SCROLLVIEW */}
      

      <ScrollView
        contentContainerStyle={{ alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: '100%' }}>
          <SootheHeader />
          <ProductScreen />
          <ProductsView />
          <ProductProcessUI />
          <ReviewsSections />
          <FAQPreviewScreen />
          <LatestStoriesScreen />
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}
