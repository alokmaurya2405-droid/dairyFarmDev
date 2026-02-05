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
  console.log("Processing Session Data:", apiResponse);

  try {
    // 1. Point to the 'data' object where your fields live
    const profile = apiResponse?.data;

    if (!profile) {
      console.error("❌ Login failed: No data found in response");
      return;
    }

    // 2. Extract ID (Login uses user_id in your preview)
    const cid = String(profile.user_id);

    // 3. THE TRANSLATOR: 
    // We map the API's 'first_name' to 'firstname' 
    // and 'phone' to 'telephone' for consistency.
    const normalizedUser = {
      customer_id: cid,
      firstname: profile.first_name || "",
      lastname: profile.last_name || "",
      email: profile.email || "",
      telephone: profile.phone || "",
      city: profile.location?.city || "",
      referral_code: profile.user_referral_code || "",
      ...profile // Keep original keys as backup
    };

    // 4. Save to State and AsyncStorage
    setUser(normalizedUser);
    await AsyncStorage.setItem('user', JSON.stringify(normalizedUser));
    await AsyncStorage.setItem('customer_id', cid);
    
    console.log("✅ Profile Sync Ready for:", normalizedUser.firstname);
  } catch (error) {
    console.error('Session Save Error:', error);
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