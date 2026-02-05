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
      <ScrollView contentContainerStyle={{ alignItems: 'center' }}>
        <View style={{ width: '100%' }}>
          {/* 🟢 Tell the header explicitly this is the Home/Index page */}
          <SootheHeader isHome={true} />
          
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