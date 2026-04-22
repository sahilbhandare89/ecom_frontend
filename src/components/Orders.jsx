import React, { useEffect, useState } from "react";
import "./Orders.css";

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const s = (status?.toLowerCase() || "unknown").replace(/\s+/g, "_");
  return (
    <span className={`status-badge s-${s}`}>
      <span className="status-dot" />
      {status || "UNKNOWN"}
    </span>
  );
};

/* ── Single Order Item ── */
const OrderItem = ({ item, index }) => (
  <div className="order-item" style={{ animationDelay: `${index * 50 + 60}ms` }}>
    <div className="item-image-wrap">
      <img
        src={`http://localhost:8080/api/product/${index + 1}/image`}
        alt={item.productName}
        onError={(e) => (e.target.src = "https://via.placeholder.com/70")}
      />
    </div>
    <div className="item-info">
      <div className="item-name">{item.productName}</div>
      <div className="item-qty">Qty: {item.quantity}</div>
    </div>
    <div className="item-subtotal">
      <span className="subtotal-label">Subtotal</span>
      <span className="subtotal-value">₹{item.totalPrice}</span>
    </div>
  </div>
);

/* ── Main Component ── */
const Orders = () => {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    fetch("http://localhost:8080/api/orders")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch orders");
        return res.json();
      })
      .then((data) => { setOrders(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  const toggle = (id) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  /* ── Loading ── */
  if (loading)
    return (
      <div className="orders-page">
        <div className="state-screen">
          <div className="spinner" />
          <p>Fetching your orders…</p>
        </div>
      </div>
    );

  /* ── Error ── */
  if (error)
    return (
      <div className="orders-page">
        <div className="state-screen error">
          <div className="state-icon">⚠️</div>
          <p>{error}</p>
        </div>
      </div>
    );

  /* ── Empty ── */
  if (!orders || orders.length === 0)
    return (
      <div className="orders-page">
        <div className="state-screen">
          <div className="state-icon">🛒</div>
          <p>No orders yet — go treat yourself!</p>
        </div>
      </div>
    );

  /* ── Orders list ── */
  return (
    <div className="orders-page">

      {/* Title */}
      <h1 className="orders-title">📦 My Orders</h1>
      <p className="orders-sub">
        {orders.length} order{orders.length !== 1 ? "s" : ""} placed
      </p>

      <div className="orders-container">
        {orders.map((order, oi) => {
          const isOpen = !!expanded[order.orderId];

          return (
            <article
              key={order.orderId}
              className={`order-card ${isOpen ? "open" : ""}`}
              style={{ animationDelay: `${oi * 65}ms` }}
            >
              {/* Card header — click to expand */}
              <div
                className="card-header"
                onClick={() => toggle(order.orderId)}
                role="button"
                aria-expanded={isOpen}
              >
                <div className="card-meta">
                  <span className="order-id">#{order.orderId}</span>
                  <span className="order-date">
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </span>
                </div>

                <div className="card-summary">
                  <StatusBadge status={order.status} />
                  <span className="order-total">₹{order.totalAmount}</span>
                  <span className={`chevron ${isOpen ? "up" : ""}`}>›</span>
                </div>
              </div>

              {/* Expandable body */}
              <div className="card-body">
                <div className="items-grid">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <OrderItem key={idx} item={item} index={idx} />
                    ))
                  ) : (
                    <p className="no-items">No items in this order</p>
                  )}
                </div>

                <div className="card-footer">
                  <div className="footer-row">
                    <span>Order Total</span>
                    <strong>₹{order.totalAmount}</strong>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default Orders;