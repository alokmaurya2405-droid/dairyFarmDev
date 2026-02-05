import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_API =
  "https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore";

/* ---------------- HELPERS ---------------- */

/**
 * OpenCart may send PHP warnings before JSON.
 * This safely extracts JSON from response.
 */
const parseSafeJson = async (response) => {
  const text = await response.text();
  const jsonStart = text.indexOf("{");
  if (jsonStart === -1) throw new Error("Invalid JSON hhelo ");
  return JSON.parse(text.slice(jsonStart));
};

/**
 * Get saved OCSESSID
 */
const getSessionCookie = async () => {
  return await AsyncStorage.getItem("sessionCookie");
};

/* ---------------- LOGIN ---------------- */

/* ---------------- LOGIN (REWRITTEN FOR STABILITY) ---------------- */

export async function loginApi(email, password) {
  const response = await fetch(`${BASE_API}/account.login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  // 1. Save the Session Cookie
  const setCookie = response.headers.get("set-cookie");
  if (setCookie) {
    const sessionCookie = setCookie.split(";")[0];
    await AsyncStorage.setItem("sessionCookie", sessionCookie);
  }

  // 2. Parse JSON using your safe parser
  const result = await parseSafeJson(response);

  // 3. If login is successful, save the customer_id immediately
  if (result.success == 1 || result.success === "1") {
    const customerId = result.data?.customer_id || result.customer_id;
    if (customerId) {
      await AsyncStorage.setItem("customer_id", String(customerId));
      console.log("✅ API SERVICE: Saved customer_id to storage:", customerId);
    }
  } else {
    throw new Error("Login failed");
  }

  return result;
}
/* ----------------  ---------------- */

const handleLogin = async () => {
  try {
    const result = await loginApi(email, password);
    if (result.success == 1) {
      // ✅ YOU MUST SAVE THE CUSTOMER ID HERE
      const customerId = String(result.data.customer_id);
      await AsyncStorage.setItem("customer_id", customerId);
      
      // Now navigate
      router.replace('/OrderManagement');
    }
  } catch (error) {
    alert("Login failed");
  }
};


/* ---------------- CART ---------------- */

export async function fetchCartList() {
  try {
    const customerId = await AsyncStorage.getItem("customer_id");
    if (!customerId) throw new Error("Not logged in");

    const response = await fetch(`${BASE_API}/cart.list`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ customer_id: customerId }),
    });

    const json = await parseSafeJson(response);
    return json.success === 1 ? json.data : [];
  } catch (e) {
    console.error(e);
    return [];
  }
}


/* ---------------- ADD TO CART ---------------- */

// 🔑 FIXED addToCartApi - Include subscription_duration

export async function addToCartApi(input) {
  try {
    let payload;

    // CHECK: Is this a "Buy Once" direct payload (like Wheat)?
    if (input.cart && Array.isArray(input.cart)) {
      payload = {
        cart: input.cart.map(item => ({
          product_id: String(item.product_id),
          quantity: String(item.quantity),
          option: item.option // Already formatted as {id: val} from Subscribe.js
        })),
        customer_id: String(input.customer_id)
      };
    } 
    // ELSE: It is a Subscription Product (Milk)
    else {
      const {
        cart_id,
        customerId,
        productId,
        quantity,
        productOptionId,
        optionValueId,
        deliveryType,
        subscriptionValue,
        startDate,
        durationMonths = 1,
        subscriptionPlanId = "1",
        deliveryTime = "12:30"
      } = input;

      const totalDays = Number(durationMonths) * 30;
      const endDateObj = new Date(startDate);
      endDateObj.setDate(endDateObj.getDate() + totalDays);

      const formatDate = (date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`; // Correct DD-MM-YYYY format
      };

      const cartItem = {
        product_id: String(productId),
        quantity: String(quantity),
        option: { [String(productOptionId)]: String(optionValueId) },
        subscription_plan_id: String(subscriptionPlanId),
        subscription_type: deliveryType,
        subscription_value: String(subscriptionValue),
        subscription_duration: String(durationMonths),
        is_subscription: 1, // Subscription Metadata
        subscription_interval: "1",
        delivery_time: deliveryTime,
        start_date: formatDate(startDate),
        end_date: formatDate(endDateObj)
      };

      if (cart_id) cartItem.cart_id = String(cart_id);

      payload = {
        cart: [cartItem],
        customer_id: String(customerId)
      };
    }

    console.log("=== API PAYLOAD ===", JSON.stringify(payload, null, 2));

    const response = await fetch(`${BASE_API}/cart.add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await parseSafeJson(response); // Using your custom parser to handle PHP warnings
    console.log("=== API RESPONSE ===", result);
    return result;
  } catch (error) {
    console.error("API Error:", error);
    return { success: 0, message: error.message };
  }
}
/* ---------------- REMOVE FROM CART ---------------- */

export async function removeFromCartApi(cartId, customerId) {
  // Ensure we don't call the API with bad data
  if (!cartId || cartId === "undefined") return { success: 0 };

  try {
    const response = await fetch(`${BASE_API}/cart.remove`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        cart_id: String(cartId), 
        customer_id: String(customerId ) 
      }),
    });
    
    // Using your custom parser
    return await parseSafeJson(response); 
  } catch (error) {
    return { success: 0 };
  }
}

/* ---------------- SUBSCRIPTIONS ---------------- */

export async function fetchSubscriptions(customerId) {
  try {
    const sessionCookie = await getSessionCookie();

    const response = await fetch(`${BASE_API}/order.SubscriptionOrders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(sessionCookie && { Cookie: sessionCookie }),
      },
      body: JSON.stringify({
        customer_id: String(customerId),
      }),
    });

    const json = await parseSafeJson(response);
    return json.success === 1 ? json.data : [];
  } catch (error) {
    console.error("Subscription API Error:", error);
    return [];
  }
}

/* ---------------- CANCELLED SUBSCRIPTIONS ---------------- */

export async function fetchCancelledSubscriptions(customerId) {
  try {
    const sessionCookie = await getSessionCookie();

    const response = await fetch(
      `${BASE_API}/order.cancelledSubscriptionOrders`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(sessionCookie && { Cookie: sessionCookie }),
        },
        body: JSON.stringify({
          customer_id: String(customerId),
        }),
      }
    );

    const json = await parseSafeJson(response);
    return json.success === 1 ? json.data : [];
  } catch (error) {
    console.error("Cancelled Subscription API Error:", error);
    return [];
  }
}

/* ---------------- ORDERS (FINAL FIX) ---------------- */

export async function fetchOrders(customerId) {
  try {
    const sessionCookie = await getSessionCookie();

    if (!sessionCookie) {
      throw new Error("User not logged in");
    }

    const response = await fetch(`${BASE_API}/order.orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Cookie: sessionCookie, // 🔥 REQUIRED
      },
      body: `customer_id=${customerId}`, // 🔥 REQUIRED
    });

    const json = await parseSafeJson(response);
    return json.success === 1 ? json.data : [];
  } catch (error) {
    console.error("Orders API Error:", error);
    return [];
  }
}

/**
 * Specialized API for Modifying an existing Cart Item
 */
export async function modifyCartApi(data) {
  try {
    // REMOVED hardcoded "216". Ensure customerId is valid.
    if (!data.customerId || data.customerId === "0") {
       throw new Error("Invalid Customer ID. Please log in again.");
    }
    
    const finalCustomerId = String(data.customerId);

    // This is the helper function
    const formatDate = (date) => {
      if (!date) return "";
      // If it's already a string in DD-MM-YYYY format, just return it
      if (typeof date === 'string' && date.includes('-') && date.length <= 10) return date;
      
      const d = new Date(date);
      return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`; 
    };

    const payload = {
      customer_id: finalCustomerId,
      cart_id: String(data.cart_id), 
      cart: [{
        product_id: String(data.productId),
        quantity: Number(data.quantity), 
        option: data.option, 
        subscription_plan_id: String(data.subscriptionPlanId),
        subscription_type: data.deliveryType,
        subscription_value: data.subscriptionValue, 
        is_subscription: 1,
        subscription_interval: "1",
        delivery_time: "12:30",
        // Call the formatDate function
        start_date: formatDate(data.startDate), 
        end_date: "12-12-2099"
      }]
    };

    console.log("🚀 Sending Payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(`https://dairyfarm.alakmalak.ca/index.php?route=extension/mstore/cart.modifycart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    // Helper to bypass PHP warnings before JSON
    const jsonStartIndex = text.indexOf('{');
    if (jsonStartIndex === -1) throw new Error("Invalid Server Response");
    
    const cleanJson = text.substring(jsonStartIndex); 
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Modify Cart Error:", error);
    return { success: 0, message: error.message };
  }
}
// Add this to your services/api.js
export const emptyCartApi = async (customerId) => {
  try {
    const formData = new FormData();
    formData.append('customer_id', customerId);
    const response = await fetch(`${BASE_API}/cart.emptyCart`, {
      method: 'POST',
      body: JSON.stringify({
          customer_id: customerId,
        }),
    });

    const rawText = await response.text();
    
    // Find the first '{' to skip PHP Warnings
    const jsonStart = rawText.indexOf('{');
    if (jsonStart === -1) throw new Error("Invalid JSON response");
    
    const cleanJson = rawText.substring(jsonStart);
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("API Error: emptyCartApi", error);
    return { success: 0 };
  }
};