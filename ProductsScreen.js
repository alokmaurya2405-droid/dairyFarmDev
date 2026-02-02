import { ScrollView } from "react-native";
import WebProductScreen from "./app/components/WebProductsScreen";

export default function ProductsScreen() {
  return (
    <ScrollView style={{ flex: 1 }}>
      <WebProductScreen />
    </ScrollView>
  );
}
