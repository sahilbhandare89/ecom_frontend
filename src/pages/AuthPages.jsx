import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "http://localhost:8080/api";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Dynamic background effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      document.documentElement.style.setProperty('--mouse-x', x);
      document.documentElement.style.setProperty('--mouse-y', y);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = async () => {
    if (!form.username || !form.password) {
      setMessage("Please fill in all fields to continue.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (isLogin) {
        // ── Real backend login ──────────────────────────────────
        const res = await fetch(`${BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: form.username, password: form.password }),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          throw new Error(errText || `Login failed (${res.status})`);
        }

        // Backend may return { token: "..." } or just the raw token string
        const data = await res.json().catch(() => null);
        const realToken = data?.token || data?.accessToken || data?.jwt || (typeof data === "string" ? data : null);

        if (!realToken) throw new Error("No token received from server.");

        login(realToken);

        // Decode role from the real JWT to decide redirect
        let role = "USER";
        try {
          const payload = JSON.parse(atob(realToken.split(".")[1]));
          const raw = payload?.role || payload?.roles?.[0] || payload?.authorities?.[0] || "USER";
          role = String(raw).toUpperCase().replace("ROLE_", "");
        } catch { /* keep USER */ }

        navigate(role === "ADMIN" ? "/dashboard" : "/products");

      } else {
        // ── Real backend register ───────────────────────────────
        const res = await fetch(`${BASE_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: form.username, password: form.password }),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          throw new Error(errText || `Registration failed (${res.status})`);
        }

        setMessage("✓ Account created! Please sign in.");
        setTimeout(() => {
          setIsLogin(true);
          setForm({ username: form.username, password: "" });
        }, 1500);
      }
    } catch (err) {
      setMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = message.startsWith("✓");

  return (
    <>
      <style>{`
        :root {
          --mouse-x: 0.5;
          --mouse-y: 0.5;
        }
        
        .auth-container {
          min-height: calc(100vh - 72px);
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0f172a;
          position: relative;
          overflow: hidden;
          font-family: var(--font-sans);
        }

        .auth-bg-blob {
          position: absolute;
          width: 800px;
          height: 800px;
          background: radial-gradient(circle at calc(var(--mouse-x) * 100%) calc(var(--mouse-y) * 100%), rgba(99, 102, 241, 0.15) 0%, transparent 50%);
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
          transition: background 0.1s ease;
        }

        .auth-glass-card {
          background: rgba(30, 41, 59, 0.7);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          padding: 48px;
          border-radius: 24px;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.1);
          width: 100%;
          max-width: 420px;
          text-align: center;
          border: 1px solid rgba(255, 255, 255, 0.08);
          position: relative;
          z-index: 1;
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .auth-logo {
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          color: white;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 32px;
          font-weight: 800;
          margin: 0 auto 28px;
          box-shadow: 0 12px 24px rgba(99, 102, 241, 0.4);
          transform: rotate(-5deg);
          transition: transform 0.3s ease;
        }

        .auth-logo:hover {
          transform: rotate(0deg) scale(1.05);
        }

        .auth-title {
          font-size: 32px;
          font-weight: 700;
          color: #f8fafc;
          margin-bottom: 8px;
          font-family: var(--font-display);
        }

        .auth-subtitle {
          font-size: 15px;
          color: #94a3b8;
          margin-bottom: 36px;
        }

        .auth-input-group {
          margin-bottom: 20px;
          text-align: left;
          position: relative;
        }

        .auth-input {
          width: 100%;
          padding: 16px 20px;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          font-size: 15px;
          color: #f8fafc;
          transition: all 0.3s ease;
          box-sizing: border-box;
          outline: none;
        }

        .auth-input::placeholder {
          color: #64748b;
        }

        .auth-input:focus {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.15);
          background: rgba(15, 23, 42, 0.8);
        }

        .auth-button {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          border: none;
          border-radius: 16px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 12px;
          box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
          position: relative;
          overflow: hidden;
        }

        .auth-button::after {
          content: "";
          position: absolute;
          top: 0; left: -100%; width: 50%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transform: skewX(-20deg);
        }

        .auth-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(99, 102, 241, 0.4);
        }

        .auth-button:hover:not(:disabled)::after {
          left: 200%;
          transition: left 0.7s ease-in-out;
        }

        .auth-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .auth-message {
          margin-top: 24px;
          padding: 14px 16px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          animation: slideUp 0.3s ease;
        }

        .auth-message.error {
          background: rgba(239, 68, 68, 0.1);
          color: #fca5a5;
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .auth-message.success {
          background: rgba(16, 185, 129, 0.1);
          color: #6ee7b7;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .auth-switch {
          margin-top: 32px;
          font-size: 15px;
          color: #94a3b8;
        }

        .auth-switch-btn {
          background: none;
          border: none;
          color: #a855f7;
          font-weight: 600;
          cursor: pointer;
          font-size: 15px;
          padding: 0;
          margin-left: 8px;
          transition: color 0.2s;
        }

        .auth-switch-btn:hover {
          color: #c084fc;
          text-decoration: underline;
        }
      `}</style>

      <div className="auth-container">
        <div className="auth-bg-blob"></div>
        <div className="auth-glass-card">
          <div className="auth-logo">S</div>
          <h1 className="auth-title">{isLogin ? "Welcome Back" : "Join ShopKart"}</h1>
          <p className="auth-subtitle">
            {isLogin ? "Sign in to access your premium account" : "Experience the future of shopping"}
          </p>

          <div className="auth-input-group">
            <input
              className="auth-input"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <div className="auth-input-group">
            <input
              className="auth-input"
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <button className="auth-button" onClick={handleSubmit} disabled={loading}>
            {loading ? "Authenticating..." : isLogin ? "Sign In" : "Create Account"}
          </button>

          {message && (
            <div className={`auth-message ${isSuccess ? "success" : "error"}`}>
              {message}
            </div>
          )}

          <div className="auth-switch">
            {isLogin ? "New to ShopKart?" : "Already have an account?"}
            <button
              className="auth-switch-btn"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
                setForm({ username: "", password: "" });
              }}
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}