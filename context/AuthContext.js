import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  


  /* ---------------- RESTORE SESSION ---------------- */
  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
  try {
    const savedUser = await AsyncStorage.getItem('user');
    const savedCustomerId = await AsyncStorage.getItem('customer_id');

    // BLOCK "undefined" STRING TRAP
    if (!savedUser || !savedCustomerId || savedCustomerId === "undefined") {
      await clearAllStorage(); 
      setUser(null);
      return;
    }

    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);
  } catch (error) {
    setUser(null);
  } finally {
    setIsLoading(false); // Ensure this is always called
  }
};

  /* ---------------- HELPER: CLEAR ALL STORAGE ---------------- */
  const clearAllStorage = async () => {
    try {
      // Specifically remove all keys used across your app
      const keys = ['user', 'customer_id', 'sessionCookie'];
      await AsyncStorage.multiRemove(keys);
      console.log("✅ Storage cleared: user, customer_id, and sessionCookie removed.");
    } catch (e) {
      console.error("Error clearing storage:", e);
    }
  };

  /* ---------------- LOGIN ---------------- */
  /* ---------------- LOGIN ---------------- */
/* ---------------- LOGIN (Fixed Nesting) ---------------- */
/* ---------------- LOGIN (Mapping user_id to customer_id) ---------------- */
const login = async (apiResponse) => {
  console.log("Processing Login Data:", apiResponse);

  try {
    // 1. Look for user_id at the TOP level (based on your JSON)
    const rawId = apiResponse?.user_id || apiResponse?.data?.user_id || apiResponse?.customer_id;

    if (!rawId || rawId === "undefined") {
      // If you see this error, it means the API response changed again
      console.error("❌ Still failing: Key 'user_id' not found in:", apiResponse);
      return;
    }

    const cid = String(rawId);

    // 2. Normalize: Force 'customer_id' to exist so your APIs don't break
    const normalizedUser = {
      ...apiResponse,
      customer_id: cid 
    };

    // 3. Save to State and Storage
    setUser(normalizedUser);
    await AsyncStorage.setItem('user', JSON.stringify(normalizedUser));
    await AsyncStorage.setItem('customer_id', cid);
    
    console.log("✅ SUCCESS! Logged in as ID:", cid);
  } catch (error) {
    console.error('Login Error:', error);
  }
};

  /* ---------------- LOGOUT ---------------- */
  const logout = async () => {
    try {
      setUser(null);
      await clearAllStorage();
      console.log("User logged out successfully");
    } catch (error) {
      console.error('Error removing user:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);