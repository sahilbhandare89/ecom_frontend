import { createContext, useState, useEffect, useCallback } from "react";

export const CartContext = createContext();

const API = "http://localhost:8080/api/cart";

function authHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem("token")}` };
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    fetch(API, { headers: authHeaders() })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.items) setCartItems(data.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { refreshCart(); }, [refreshCart]);

  // Matches Cart.jsx calls: updateQuantity(item.id, product.id, quantity)
  const updateQuantity = (cartItemId, productId, quantity) => {
    if (quantity < 1) return removeFromCart(cartItemId, productId);
    
    // Also try making backend call for completeness if needed, but local for now
    fetch(`${API}/update`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ productId, quantity })
    }).catch(() => {});

    setCartItems((prev) =>
      prev.map((item) => item.id === cartItemId ? { ...item, quantity } : item)
    );
  };

  // Matches Cart.jsx calls: removeFromCart(item.id, product.id)
  const removeFromCart = (cartItemId, productId) => {
    fetch(`${API}/remove/${productId}`, {
      method: "DELETE",
      headers: authHeaders()
    }).catch(() => {});

    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const syncCart = (updatedCart) => {
    if (updatedCart?.items) setCartItems(updatedCart.items);
  };

  return (
    <CartContext.Provider value={{ cartItems, loading, updateQuantity, removeFromCart, syncCart, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}