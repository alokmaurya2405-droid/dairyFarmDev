// app/_layout.js
import { Stack } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';
import { MenuProvider } from '../context/MenuContext';
import MenuOverlay from './menu/MenuOverlay';

export default function RootLayout() {
  return (
    <AuthProvider>
      <MenuProvider>
        <>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="signin" />
            <Stack.Screen name="products" />
            <Stack.Screen name="product/[id]" />

            <Stack.Screen
              name="menu"
              options={{
                presentation: 'transparentModal',
                animation: 'fade',
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
          </Stack>

          {/* Overlay must be OUTSIDE Stack */}
          <MenuOverlay />
        </>
      </MenuProvider>
    </AuthProvider>
  );
}
