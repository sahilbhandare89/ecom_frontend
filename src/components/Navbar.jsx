import { useState, useEffect, useContext } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const C = {
  accent: "#c84b31",
  navy:   "#1c2340",
};

export default function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { cartItems } = useContext(CartContext);
  const cartCount = cartItems?.length || 0;
  
  const { token, isAdmin, logout } = useAuth();

  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "");

  useEffect(() => {
    setSearchInput(searchParams.get("q") || "");
  }, [searchParams]);

  const onSearch = () => {
    if (searchInput.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchInput.trim())}`);
    } else {
      navigate(`/products`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <>
      <style>{`
        .nav-root {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          color: var(--text-main);
          height: 72px;
          padding: 0 32px;
          display: flex;
          align-items: center;
          gap: 24px;
          position: sticky;
          top: 0;
          z-index: 200;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
          transition: all 0.3s ease;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          flex-shrink: 0;
          text-decoration: none;
          color: inherit;
          transition: transform 0.2s ease;
        }
        .nav-logo:hover {
          transform: translateY(-1px);
        }
        .nav-logo-icon {
          width: 38px;
          height: 38px;
          background: linear-gradient(135deg, var(--primary), var(--primary-dark));
          color: white;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 20px;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(92, 107, 192, 0.3);
        }
        .nav-logo-text {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 22px;
          letter-spacing: -0.5px;
          background: linear-gradient(135deg, var(--text-main), var(--text-muted));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .nav-search {
          flex: 1;
          display: flex;
          max-width: 540px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: var(--bg-color);
          border: 1px solid var(--border);
          transition: all 0.2s ease;
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
        }
        .nav-search:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(92, 107, 192, 0.15);
          background: #ffffff;
        }
        .nav-search input {
          flex: 1;
          padding: 12px 18px;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-main);
          font-size: 14px;
          font-family: var(--font-sans);
        }
        .nav-search input::placeholder {
          color: #94a3b8;
        }
        .nav-search button {
          padding: 0 24px;
          background: var(--primary);
          border: none;
          color: #fff;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: var(--font-sans);
        }
        .nav-search button:hover {
          background: var(--primary-dark);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
          margin-left: auto;
        }

        .nav-cart, .nav-btn-dash {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1px solid var(--border);
          color: var(--text-main);
          padding: 10px 18px;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
          font-family: var(--font-sans);
          box-shadow: var(--shadow-sm);
        }
        .nav-cart:hover, .nav-btn-dash:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }
        .nav-cart-badge {
          background: var(--secondary);
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          min-width: 22px;
          height: 22px;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 6px;
          line-height: 1;
          box-shadow: 0 2px 8px rgba(255, 112, 67, 0.4);
        }

        .nav-btn-logout {
          background: #f1f5f9;
          border: 1px solid transparent;
          color: #475569;
          padding: 10px 20px;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s ease;
          font-family: var(--font-sans);
        }
        .nav-btn-logout:hover {
          background: #e2e8f0;
          color: #1e293b;
        }

        .nav-btn-login {
          background: linear-gradient(135deg, var(--primary), var(--primary-dark));
          border: none;
          color: white;
          padding: 10px 24px;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s ease;
          font-family: var(--font-sans);
          box-shadow: 0 4px 12px rgba(92, 107, 192, 0.25);
        }
        .nav-btn-login:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(92, 107, 192, 0.35);
        }
      `}</style>

      <header className="nav-root">

        {/* Logo */}
        <div className="nav-logo" onClick={() => navigate("/products")}>
          <div className="nav-logo-icon">S</div>
          <span className="nav-logo-text">ShopKart</span>
        </div>

        {/* Search */}
        <div className="nav-search">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            placeholder="Search products..."
          />
          <button onClick={onSearch}>Search</button>
        </div>

        {/* Right actions */}
        <div className="nav-actions">
          
          {/* Dashboard (Admin Only) */}
          {isAdmin && (
            <button className="nav-btn-dash" onClick={() => navigate("/dashboard")}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px' }}>
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              Dashboard
            </button>
          )}

          {/* Cart */}
          <button className="nav-cart" onClick={() => navigate("/cart")}>
            🛒
            <span className="nav-cart-badge">{cartCount}</span>
          </button>

          {/* Login / Logout */}
          {token ? (
            <button className="nav-btn-logout" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button className="nav-btn-login" onClick={() => navigate("/auth")}>
              Login
            </button>
          )}

        </div>
      </header>
    </>
  );
}