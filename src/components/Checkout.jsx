import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

const Checkout = () => {
  const navigate = useNavigate();

  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);

  // ✅ TOTAL WITH QUANTITY
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // 🧍 INPUT HANDLER
  const handleChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  // 🚀 PLACE ORDER (CONNECTED TO BACKEND)
  const placeOrder = async () => {
    if (cart.length === 0) {
      alert("Cart is empty ❌");
      return;
    }

    if (!customer.name || !customer.phone || !customer.address) {
      alert("Please fill all details ❗");
      return;
    }

    setLoading(true);

    try {
      // 🔍 DEBUG
      console.log("CART:", cart);

      // 🔥 CORRECT REQUEST FORMAT
      const orderRequest = {
        items: cart.map((item) => ({
          productId: Number(item.id),
          quantity: Number(item.quantity || 1),
        })),
      };

      console.log("SENDING:", orderRequest);

      const response = await fetch("http://localhost:8080/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderRequest),
      });

      const data = await response.json();
      console.log("RESPONSE:", data);

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      // ✅ SUCCESS
      localStorage.removeItem("cart");
      alert("Order placed successfully 🎉");

      navigate("/orders");

    } catch (err) {
      console.error("Checkout Error:", err);
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="checkout-container">

        <h2 className="checkout-title">💳 Checkout</h2>

        {/* 🧍 CUSTOMER FORM */}
        <div className="checkout-form">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={customer.name}
            onChange={handleChange}
          />
          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={customer.phone}
            onChange={handleChange}
          />
          <textarea
            name="address"
            placeholder="Address"
            className="full-width"
            value={customer.address}
            onChange={handleChange}
          ></textarea>
        </div>

        {/* 🧾 ORDER SUMMARY */}
        <div className="checkout-items">
          <h3>🧾 Order Summary</h3>

          {cart.map((item, index) => (
            <div key={index} className="checkout-item">
              <div>
                <p className="item-name">{item.name}</p>
                <p>Qty: {item.quantity}</p>
              </div>

              <div className="item-price">
                ₹ {item.price * item.quantity}
              </div>
            </div>
          ))}
        </div>

        {/* 💰 TOTAL */}
        <h3 className="total">Total: ₹ {total}</h3>

        {/* 🚀 BUTTON */}
        <button
          className="checkout-btn"
          onClick={placeOrder}
          disabled={loading}
        >
          {loading ? "Placing Order..." : "Place Order 🚀"}
        </button>

      </div>
    </div>
  );
};

export default Checkout;