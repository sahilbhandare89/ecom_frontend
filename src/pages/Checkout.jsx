import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handlePayment = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => navigate("/products"), 3000);
    }, 2000);
  };

  if (success) {
    return (
      <div className="checkout-page" style={{ justifyContent: "center", alignItems: "center" }}>
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h2>Payment Successful!</h2>
          <p>Your order has been placed. You'll receive an email confirmation shortly.</p>
          <p style={{ fontSize: 13, color: "#64748b", marginTop: 24 }}>Redirecting to home...</p>
        </div>
        <style>{`
          .success-card {
            background: var(--surface);
            padding: 48px;
            border-radius: var(--radius-lg);
            text-align: center;
            box-shadow: var(--shadow-md);
            animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          }
          .success-icon {
            width: 80px; height: 80px;
            background: #10b981; color: white;
            font-size: 40px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            margin: 0 auto 24px;
            box-shadow: 0 12px 24px rgba(16, 185, 129, 0.3);
          }
          @keyframes popIn {
            0% { transform: scale(0.8); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .checkout-page {
          min-height: calc(100vh - 72px);
          background: var(--bg-color);
          padding: 40px 24px;
          display: flex;
          justify-content: center;
          font-family: var(--font-sans);
        }
        .checkout-container {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 32px;
          width: 100%;
          max-width: 1100px;
        }
        @media (max-width: 800px) {
          .checkout-container { grid-template-columns: 1fr; }
        }
        .section-title {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 24px;
          color: var(--text-main);
          font-family: var(--font-display);
        }
        .card {
          background: var(--surface);
          border-radius: var(--radius-lg);
          padding: 32px;
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border);
        }
        .form-group { margin-bottom: 20px; }
        .form-label {
          display: block; font-size: 14px; font-weight: 600;
          margin-bottom: 8px; color: var(--text-main);
        }
        .form-input {
          width: 100%; padding: 14px 16px; border: 1px solid var(--border);
          border-radius: var(--radius-md); font-size: 15px;
          transition: all 0.2s; background: #f8fafc; outline: none;
        }
        .form-input:focus {
          border-color: var(--primary); background: white;
          box-shadow: 0 0 0 3px rgba(92, 107, 192, 0.15);
        }
        .row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        
        .cc-visual {
          width: 100%; height: 200px;
          background: linear-gradient(135deg, #1e293b, #0f172a);
          border-radius: 16px; padding: 24px; color: white;
          position: relative; overflow: hidden; margin-bottom: 32px;
          box-shadow: 0 16px 32px rgba(15, 23, 42, 0.2);
        }
        .cc-visual::before {
          content: ""; position: absolute; top: -50%; left: -50%;
          width: 200%; height: 200%;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
        }
        .cc-chip {
          width: 45px; height: 35px; background: linear-gradient(135deg, #fcd34d, #fbbf24);
          border-radius: 6px; margin-bottom: 30px;
        }
        .cc-number { font-family: monospace; font-size: 22px; letter-spacing: 2px; margin-bottom: 20px; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
        .cc-details { display: flex; justify-content: space-between; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #cbd5e1; }
        
        .pay-btn {
          width: 100%; padding: 16px; background: linear-gradient(135deg, var(--primary), var(--primary-dark));
          color: white; border: none; border-radius: var(--radius-md);
          font-size: 16px; font-weight: 700; cursor: pointer;
          transition: all 0.2s; box-shadow: 0 8px 16px rgba(92, 107, 192, 0.25);
          display: flex; align-items: center; justify-content: center; gap: 12px;
        }
        .pay-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(92, 107, 192, 0.35); }
        .pay-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        
        .summary-item { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 15px; color: var(--text-muted); }
        .summary-total { display: flex; justify-content: space-between; margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--border); font-size: 20px; font-weight: 800; color: var(--text-main); }
      `}</style>
      <div className="checkout-page">
        <div className="checkout-container">
          
          {/* Payment Form */}
          <div className="card">
            <h2 className="section-title">Payment Method</h2>
            
            <div className="cc-visual">
              <div className="cc-chip"></div>
              <div className="cc-number">•••• •••• •••• 4242</div>
              <div className="cc-details">
                <div><span>Card Holder</span><br/><strong style={{color:"white", fontSize: 15}}>John Doe</strong></div>
                <div><span>Expires</span><br/><strong style={{color:"white", fontSize: 15}}>12/28</strong></div>
              </div>
            </div>

            <form onSubmit={handlePayment}>
              <div className="form-group">
                <label className="form-label">Cardholder Name</label>
                <input className="form-input" placeholder="John Doe" required />
              </div>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input className="form-input" placeholder="0000 0000 0000 0000" maxLength="19" required />
              </div>
              <div className="row">
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input className="form-input" placeholder="MM/YY" maxLength="5" required />
                </div>
                <div className="form-group">
                  <label className="form-label">CVC</label>
                  <input className="form-input" type="password" placeholder="•••" maxLength="4" required />
                </div>
              </div>
              <button type="submit" className="pay-btn" disabled={loading}>
                {loading ? "Processing..." : "Pay Now"}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="card" style={{ height: "fit-content" }}>
            <h2 className="section-title">Order Summary</h2>
            <div className="summary-item">
              <span>Subtotal</span>
              <span>₹42,500</span>
            </div>
            <div className="summary-item">
              <span>Shipping</span>
              <span style={{ color: "var(--success)" }}>Free</span>
            </div>
            <div className="summary-item">
              <span>Taxes</span>
              <span>₹1,200</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span style={{ color: "var(--primary)" }}>₹43,700</span>
            </div>
            
            <div style={{ marginTop: 32, padding: 16, background: "#f8fafc", borderRadius: "var(--radius-sm)", fontSize: 13, color: "var(--text-muted)", display: "flex", gap: 12 }}>
              <span style={{ fontSize: 24 }}>🔒</span>
              <p>Payments are secure and encrypted. We do not store your full card details on our servers.</p>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
