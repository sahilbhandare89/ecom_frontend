import React, { useEffect, useState, useMemo, useCallback, useContext } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { CartContext } from "../context/CartContext";

const BASE_URL = "http://localhost:8080/api";

const C = {
  bg:        "var(--bg-color)",
  card:      "var(--surface)",
  accent:    "var(--primary)",
  accentLt:  "#eef2ff",
  navy:      "var(--text-main)",
  text:      "var(--text-main)",
  muted:     "var(--text-muted)",
  border:    "var(--border)",
  tag:       "#ecfdf5",
  tagText:   "var(--success)",
  yellow:    "#fffbeb",
  yellowTxt: "#d97706",
  success:   "var(--success)",
  successBg: "#ecfdf5",
};

/* ── Cart API ────────────────────────────────────────────────── */
function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function addToCartAPI(productId, quantity = 1) {
  const res = await fetch(`${BASE_URL}/cart/add`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ productId, quantity }),
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => `Error ${res.status}`);
    throw new Error(msg || `Add to cart failed: ${res.status}`);
  }
  return res.json();
}

async function fetchCartAPI() {
  const res = await fetch(`${BASE_URL}/cart`, { headers: authHeaders() });
  if (!res.ok) return null;
  return res.json();
}

/* ── Global Styles ───────────────────────────────────────────── */
const GlobalStyle = () => (
  <style>{`
    * { box-sizing: border-box; margin: 0; padding: 0; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes shimmer {
      0%   { background-position: -600px 0; }
      100% { background-position:  600px 0; }
    }
    @keyframes toastIn {
      from { opacity: 0; transform: translateX(-50%) translateY(16px) scale(0.95); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    }
    @keyframes toastOut {
      from { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
      to   { opacity: 0; transform: translateX(-50%) translateY(10px) scale(0.95); }
    }

    .prod-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      animation: fadeUp 0.5s ease backwards;
      box-shadow: var(--shadow-sm);
    }
    .prod-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-hover);
      border-color: rgba(92, 107, 192, 0.3);
    }
    .prod-card:hover .prod-img { transform: scale(1.08); }

    .add-btn {
      width: calc(100% - 32px);
      margin: 0 16px 16px;
      padding: 12px;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white;
      border: none;
      border-radius: var(--radius-md);
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 4px 12px rgba(92, 107, 192, 0.2);
    }
    .add-btn:hover:not(:disabled)  { 
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(92, 107, 192, 0.3);
    }
    .add-btn:active:not(:disabled) { transform: scale(0.98); }
    .add-btn:disabled { opacity: 0.7; cursor: not-allowed; background: var(--text-muted); box-shadow: none; }
    .add-btn.success  { background: linear-gradient(135deg, var(--success), #059669); box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2); }

    .sort-btn {
      padding: 8px 18px;
      border-radius: 24px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 14px;
      color: var(--text-muted);
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
    }
    .sort-btn:hover { 
      border-color: var(--primary); 
      color: var(--primary); 
      background: rgba(92, 107, 192, 0.05);
    }
    .sort-btn.sort-active {
      background: var(--primary);
      border-color: var(--primary);
      color: white;
      font-weight: 600;
      box-shadow: 0 4px 10px rgba(92, 107, 192, 0.2);
    }

    .page-btn {
      width: 40px; height: 40px;
      border-radius: 50%;
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 14px;
      cursor: pointer;
      color: var(--text-main);
      font-weight: 600;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .page-btn:hover:not(:disabled) { 
      border-color: var(--primary); 
      color: var(--primary); 
      background: rgba(92, 107, 192, 0.05);
    }
    .page-btn.page-active { 
      background: var(--primary); 
      border-color: var(--primary); 
      color: white; 
      box-shadow: 0 4px 10px rgba(92, 107, 192, 0.2);
    }
    .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

    .shimmer-box {
      background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
      background-size: 600px 100%;
      animation: shimmer 1.5s infinite linear;
      border-radius: var(--radius-sm);
    }

    .toast {
      position: fixed;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      padding: 14px 24px;
      border-radius: var(--radius-md);
      font-size: 14px;
      font-weight: 600;
      z-index: 9999;
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: var(--shadow-hover);
      animation: toastIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    }
    .toast.hiding { animation: toastOut 0.3s ease both; }
    .toast.toast-success { background: #10b981; color: white; }
    .toast.toast-error   { background: #ef4444; color: white; }
    .toast.toast-login   { background: #1e293b; color: white; border: 1px solid #334155; }
    .toast-login-btn {
      background: var(--primary);
      color: white;
      border: none;
      border-radius: var(--radius-sm);
      padding: 6px 14px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      transition: background 0.2s;
    }
    .toast-login-btn:hover { background: var(--primary-dark); }
  `}</style>
);

/* ── Toast ───────────────────────────────────────────────────── */
const Toast = ({ message, type, hiding, onLoginClick }) => {
  if (!message) return null;
  if (type === "login") {
    return (
      <div className={`toast toast-login${hiding ? " hiding" : ""}`}>
        🔒 Please login to add items to cart
        <button className="toast-login-btn" onClick={onLoginClick}>Login →</button>
      </div>
    );
  }
  return (
    <div className={`toast toast-${type}${hiding ? " hiding" : ""}`}>
      {type === "success" ? "✓ " : "✕ "}{message}
    </div>
  );
};

/* ── useToast ────────────────────────────────────────────────── */
function useToast() {
  const [toast, setToast] = useState({ message: "", type: "success", hiding: false });
  const timeoutRef = React.useRef(null);

  const show = useCallback((message, type = "success") => {
    clearTimeout(timeoutRef.current);
    setToast({ message, type, hiding: false });
    const duration = type === "login" ? 5000 : 2500;
    timeoutRef.current = setTimeout(() => {
      setToast((t) => ({ ...t, hiding: true }));
      setTimeout(() => setToast({ message: "", type: "success", hiding: false }), 320);
    }, duration);
  }, []);

  return { toast, show };
}

/* ── Skeleton ────────────────────────────────────────────────── */
const Skeleton = () => (
  <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 16, overflow: "hidden" }}>
    <div className="shimmer-box" style={{ height: 210 }} />
    <div style={{ padding: "14px 14px 18px" }}>
      <div className="shimmer-box" style={{ height: 11, width: "45%", marginBottom: 10 }} />
      <div className="shimmer-box" style={{ height: 14, width: "85%", marginBottom: 6 }} />
      <div className="shimmer-box" style={{ height: 14, width: "65%", marginBottom: 14 }} />
      <div className="shimmer-box" style={{ height: 22, width: "40%" }} />
    </div>
    <div className="shimmer-box" style={{ height: 40, margin: "0 12px 14px", borderRadius: 10 }} />
  </div>
);

/* ── Product Card ────────────────────────────────────────────── */
const ProductCard = ({ product, index, onAddToCart }) => {
  const [imgErr, setImgErr] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded]   = useState(false);

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) { onAddToCart(null, "login", null); return; }
    setAdding(true);
    try {
      const updatedCart = await addToCartAPI(product.id);
      setAdded(true);
      onAddToCart(product.name, "success", updatedCart);
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      onAddToCart(err.message || "Failed to add to cart", "error", null);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="prod-card" style={{ animationDelay: `${index * 50}ms` }}>
      <div style={{
        height: 210, background: C.accentLt,
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden", padding: 16, position: "relative",
      }}>
        {imgErr ? (
          <span style={{ fontSize: 48, filter: "grayscale(1)", opacity: 0.5 }}>📦</span>
        ) : (
          <img
            className="prod-img"
            src={`${BASE_URL}/product/${product.id}/image`}
            alt={product.name}
            onError={() => setImgErr(true)}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)" }}
          />
        )}
        <span style={{
          position: "absolute", top: 12, left: 12,
          background: "rgba(255,255,255,0.9)", color: "var(--text-main)",
          fontSize: 10, fontWeight: 700, letterSpacing: "1px",
          textTransform: "uppercase", padding: "4px 10px", borderRadius: "20px",
          backdropFilter: "blur(4px)", boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
        }}>
          {product.brand}
        </span>
      </div>

      <div style={{ padding: "20px 16px 16px", flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{
          fontSize: 14, color: C.text, fontWeight: 600, lineHeight: 1.4,
          display: "-webkit-box", WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {product.name}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: "#fbbf24", fontSize: 14 }}>{'★'.repeat(Math.floor(4 + Math.random() * 2))}</span>
          <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>{Math.floor(40 + Math.random() * 200)} reviews</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11, fontWeight: 600, background: C.tag, color: C.tagText, padding: "2px 8px", borderRadius: 20 }}>
            ✓ In Stock
          </span>
          <span style={{ fontSize: 11, fontWeight: 600, background: C.yellow, color: C.yellowTxt, padding: "2px 8px", borderRadius: 20 }}>
            Free Ship
          </span>
        </div>
        <p style={{ fontSize: 22, fontWeight: 800, color: C.accent, marginTop: 4 }}>
          ₹{Number(product.price).toLocaleString("en-IN")}
        </p>
      </div>

      <button
        className={`add-btn${added ? " success" : ""}`}
        disabled={adding}
        onClick={handleAddToCart}
      >
        {adding ? "Adding…" : added ? "✓ Added!" : "+ Add to Cart"}
      </button>
    </div>
  );
};



/* ── Main Component ──────────────────────────────────────────── */
const ProductList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { syncCart } = useContext(CartContext); // ✅ sync context on add
  const isLoggedIn = !!localStorage.getItem("token");

  const [products, setProducts]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages]   = useState(0);
  const search = searchParams.get("q") || "";
  const [sortBy, setSortBy]           = useState("default");
  const [category, setCategory]       = useState("All");
  const [priceRange, setPriceRange]   = useState("All");
  const { toast, show: showToast }    = useToast();

  useEffect(() => {
    setLoading(true);
    setError(null);
    axios
      .get(`${BASE_URL}/product?page=${currentPage}&size=12`)
      .then((res) => {
        setProducts(res.data.content || []);
        setTotalPages(res.data.totalPages || 0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [currentPage]);

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.brand?.toLowerCase().includes(search.toLowerCase())
    );
    
    // Category Filter (Static mock)
    if (category !== "All") {
      // In a real app we would filter by p.category, but here we'll mock it based on brand for demonstration
      list = list.filter(p => true); // Placeholder as API doesn't return categories currently
    }
    
    // Price Filter
    if (priceRange !== "All") {
      if (priceRange === "under10k") list = list.filter(p => p.price < 10000);
      if (priceRange === "10k-50k") list = list.filter(p => p.price >= 10000 && p.price <= 50000);
      if (priceRange === "over50k") list = list.filter(p => p.price > 50000);
    }
    
    if (sortBy === "low")  list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "name") list = [...list].sort((a, b) => a.name?.localeCompare(b.name));
    return list;
  }, [products, search, sortBy, category, priceRange]);



  // ✅ Updates global CartContext
  const handleAddToCart = useCallback((nameOrError, type, updatedCart) => {
    if (type === "success") {
      showToast(`"${nameOrError}" added to cart!`, "success");
      if (updatedCart?.items) {
        syncCart(updatedCart);
      }
    } else if (type === "login") {
      showToast("login", "login");
    } else {
      showToast(nameOrError, "error");
    }
  }, [showToast, syncCart]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <GlobalStyle />

      <Toast
        message={toast.message}
        type={toast.type}
        hiding={toast.hiding}
        onLoginClick={() => navigate("/auth")}
      />



      <div style={{
        background: "var(--surface)", borderBottom: "1px solid var(--border)",
        padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap",
        boxShadow: "0 1px 2px rgba(0,0,0,0.02)", gap: 16
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", marginRight: 4 }}>Category:</span>
          {[
            "All", "Electronics", "Fashion", "Home", "Sports"
          ].map((cat) => (
            <button key={cat} className={`sort-btn${category === cat ? " sort-active" : ""}`} onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
          
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)", marginLeft: 12, marginRight: 4 }}>Price:</span>
          <select 
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            style={{ 
              padding: "8px 16px", borderRadius: 20, border: "1px solid var(--border)", 
              background: "var(--surface)", color: "var(--text-main)", fontWeight: 500, outline: "none", cursor: "pointer"
            }}
          >
            <option value="All">All Prices</option>
            <option value="under10k">Under ₹10,000</option>
            <option value="10k-50k">₹10,000 - ₹50,000</option>
            <option value="over50k">Over ₹50,000</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-muted)" }}>Sort by:</span>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ 
              padding: "8px 16px", borderRadius: 20, border: "1px solid var(--border)", 
              background: "var(--surface)", color: "var(--text-main)", fontWeight: 500, outline: "none", cursor: "pointer"
            }}
          >
            <option value="default">Recommended</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="name">Name: A-Z</option>
          </select>
        </div>
      </div>

      <main style={{ maxWidth: 1280, margin: "0 auto", padding: "28px 24px 60px" }}>
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 20 }}>
            {Array(12).fill(0).map((_, i) => <Skeleton key={i} />)}
          </div>
        )}

        {!loading && error && (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <p style={{ fontSize: 52 }}>⚠️</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: "12px 0 6px" }}>Something went wrong</p>
            <p style={{ color: C.muted, fontSize: 14, marginBottom: 24 }}>{error}</p>
            <button onClick={() => window.location.reload()}
              style={{ padding: "10px 28px", background: C.accent, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <p style={{ fontSize: 52 }}>🛍️</p>
            <p style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: "12px 0 6px" }}>No products found</p>
            <p style={{ color: C.muted, fontSize: 14 }}>Try a different search term</p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 20 }}>
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 48 }}>
            <button className="page-btn" disabled={currentPage === 0} onClick={() => setCurrentPage((p) => p - 1)}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} className={`page-btn${i === currentPage ? " page-active" : ""}`} onClick={() => setCurrentPage(i)}>
                {i + 1}
              </button>
            ))}
            <button className="page-btn" disabled={currentPage === totalPages - 1} onClick={() => setCurrentPage((p) => p + 1)}>›</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductList;