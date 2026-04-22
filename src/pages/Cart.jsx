import { useContext, useEffect } from "react";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import "./Cart.css";

const Cart = () => {
  const {
    cartItems = [],
    loading,
    removeFromCart,
    updateQuantity,
    refreshCart,
  } = useContext(CartContext);

  const navigate = useNavigate();

  useEffect(() => {
    if (typeof refreshCart === "function") refreshCart();
  }, [refreshCart]);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity, 0
  );

  const itemLabel = cartItems.length === 1 ? "1 item" : `${cartItems.length} items`;

  // ✅ Show loader while fetching — prevents empty flash
  if (loading) {
    return (
      <div className="cart-page">
        <h1 className="cart-title">🛒 Your Cart</h1>
        <div style={{
          textAlign: "center", padding: "80px 20px",
          color: "#8a8a9a", fontSize: 16,
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
          Loading your cart...
        </div>
      </div>
    );
  }

  // ✅ Only show empty after loading is confirmed done
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h1 className="cart-title">🛒 Your Cart</h1>
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>😴</p>
          <p className="empty-cart">Your cart is empty</p>
          <button
            onClick={() => navigate("/products")}
            style={{
              marginTop: 20, padding: "12px 32px", background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
              color: "#fff", border: "none", borderRadius: "var(--radius-md)",
              fontWeight: 600, cursor: "pointer", fontSize: 15,
              boxShadow: "0 4px 12px rgba(92, 107, 192, 0.25)"
            }}
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-title">🛒 Your Cart</h1>

      <div className="cart-container">
        {cartItems.map((item) => {
          const product = item.product;
          if (!product) return null;

          return (
            <div className="cart-item" key={item.id}>
              <img
                src={`http://localhost:8080/api/product/${product.id}/image`}
                alt={product.name}
                onError={(e) => { e.target.style.display = "none"; }}
              />

              <div className="cart-info">
                <h3>{product.name}</h3>
                <p style={{ fontSize: 13, color: "#8a8a9a" }}>{product.brand}</p>
                <p className="cart-price">
                  ₹{Number(item.price).toLocaleString("en-IN")}
                </p>

                {/* ✅ Pass both cartItemId and productId */}
                <div className="quantity-controls">
                  <button onClick={() => updateQuantity(item.id, product.id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, product.id, item.quantity + 1)}>+</button>
                </div>
              </div>

              <div style={{
                display: "flex", flexDirection: "column",
                alignItems: "flex-end", gap: 8,
              }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: "#1c2340" }}>
                  ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                </p>
                {/* ✅ Pass both cartItemId and productId */}
                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item.id, product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}

        <div className="cart-summary">
          <div>
            <p style={{ fontSize: 13, color: "#8a8a9a", marginBottom: 4 }}>
              {itemLabel}
            </p>
            <h2>Total: ₹{Number(total).toLocaleString("en-IN")}</h2>
          </div>
          <button className="checkout-btn" onClick={() => navigate("/checkout")}>
            Checkout 💳
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;