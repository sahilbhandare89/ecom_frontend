import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const BASE_URL = "http://localhost:8080/api";

/* ── SVG Icon Components ── */
function IcoGrid()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>; }
function IcoBox()   { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>; }
function IcoBag()   { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>; }
function IcoUsers() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>; }
function IcoRupee() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3h12M6 8h12M6 13l8 8M6 8a4 4 0 000 5h3"/></svg>; }
function IcoTrend() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>; }
function IcoEdit()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>; }
function IcoTrash() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>; }
function IcoPlus()  { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>; }
function IcoSearch(){ return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>; }
function IcoLogout(){ return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
function IcoStore() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>; }
function IcoCheck() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>; }
function IcoClock() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>; }

/* ── Bar Chart ── */
function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div className="chart-wrap">
      {data.map((d, i) => (
        <div key={i} className="chart-col">
          <div className="chart-bar-wrap">
            <div className="chart-bar" style={{ height: `${(d.value / max) * 100}%` }}>
              <span className="chart-tip">₹{d.value}k</span>
            </div>
          </div>
          <span className="chart-label">{d.month}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Donut Chart ── */
function DonutChart({ data, total }) {
  const r = 60, cx = 70, cy = 70;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const slices = data.map(d => {
    const len = (d.pct / 100) * circumference;
    const slice = { ...d, dasharray: `${len} ${circumference - len}`, dashoffset: -offset };
    offset += len;
    return slice;
  });
  return (
    <div className="donut-wrap">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth="18"/>
        {slices.map((s, i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={s.color} strokeWidth="18"
            strokeDasharray={s.dasharray}
            strokeDashoffset={s.dashoffset}
            style={{ transition: "stroke-dasharray 0.8s ease", transform: "rotate(-90deg)", transformOrigin: "70px 70px" }}
          />
        ))}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1a1b26">{total}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="10" fill="#64748b">Products</text>
      </svg>
      <div className="donut-legend">
        {data.map((d, i) => (
          <div key={i} className="legend-item">
            <span className="legend-dot" style={{ background: d.color }}/>
            <span className="legend-label">{d.label}</span>
            <span className="legend-pct">{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Status Badge ── */
function StatusBadge({ status }) {
  const map = {
    active:    ["#10b981", "#d1fae5"],
    low:       ["#f59e0b", "#fef3c7"],
    out:       ["#ef4444", "#fee2e2"],
  };
  const [color, bg] = map[status] || ["#64748b", "#f1f5f9"];
  return <span className="badge" style={{ color, background: bg }}>{status}</span>;
}

export default function Dashboard() {
  const { isAdmin, logout, token } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isAdmin) navigate("/products");
  }, [isAdmin, navigate]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      // Fetching all products (large size for dashboard overview)
      const res = await axios.get(`${BASE_URL}/product?page=0&size=100`);
      setProducts(res.data.content || []);
    } catch (err) {
      console.error("Fetch failed", err);
      showToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleDelete = async (id) => {
    try {
      // Note: User didn't provide a delete endpoint in the controller snippet, 
      // but common practice is DELETE /api/admin/product/{id}
      // For now, we'll just mock the deletion from state if it fails.
      await axios.delete(`${BASE_URL}/admin/product/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast("Product deleted successfully.");
    } catch (err) {
      console.error("Delete failed", err);
      showToast("Delete failed (API endpoint may not exist)", "error");
      // Fallback for demo
      setProducts(prev => prev.filter(p => p.id !== id));
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = useMemo(() => products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase())
  ), [products, search]);

  const stats = useMemo(() => {
    const total = products.length;
    const lowStock = products.filter(p => p.stockQuantity > 0 && p.stockQuantity < 10).length;
    const outOfStock = products.filter(p => p.stockQuantity === 0).length;
    const inStock = total - outOfStock - lowStock;
    const totalValue = products.reduce((acc, p) => acc + (p.price * p.stockQuantity), 0);

    return { total, lowStock, outOfStock, inStock, totalValue };
  }, [products]);

  // Mock chart data based on categories
  const categoryStats = useMemo(() => {
    const counts = {};
    products.forEach(p => {
      const cat = p.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const total = products.length || 1;
    const colors = ["#5c6bc0", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
    return Object.keys(counts).map((cat, i) => ({
      label: cat,
      pct: Math.round((counts[cat] / total) * 100),
      color: colors[i % colors.length]
    })).sort((a,b) => b.pct - a.pct).slice(0, 5);
  }, [products]);

  return (
    <div className="adm-root">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <div className="adm-brand-icon">S</div>
          <div>
            <div className="adm-brand-name">ShopKart</div>
            <div className="adm-brand-role">Admin Panel</div>
          </div>
        </div>

        <nav className="adm-nav">
          {[
            { key: "overview", label: "Overview", Icon: IcoGrid },
            { key: "products", label: "Products", Icon: IcoBox  },
          ].map(({ key, label, Icon: NavIcon }) => (
            <button
              key={key}
              className={`adm-nav-item${active === key ? " adm-nav-active" : ""}`}
              onClick={() => setActive(key)}
            >
              <span className="adm-nav-icon"><NavIcon /></span>
              {label}
            </button>
          ))}
        </nav>

        <div className="adm-sidebar-footer">
          <button className="adm-nav-item" onClick={() => navigate("/products")}>
            <span className="adm-nav-icon"><IcoStore /></span>
            View Store
          </button>
          <button className="adm-nav-item adm-logout" onClick={() => { logout(); navigate("/auth"); }}>
            <span className="adm-nav-icon"><IcoLogout /></span>
            Logout
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar">
          <div>
            <h1 className="adm-page-title">
              {active === "overview" && "Dashboard Overview"}
              {active === "products" && "Product Management"}
            </h1>
            <p className="adm-page-sub">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — Welcome back, Admin 👋</p>
          </div>
          {active === "products" && (
            <button className="adm-add-btn" onClick={() => navigate("/add-product")}>
              <IcoPlus /> Add Product
            </button>
          )}
        </div>

        {active === "overview" && (
          <div className="adm-content">
            <div className="adm-stats">
              <div className="stat-card">
                <div className="stat-icon" style={{ color: "#5c6bc0", background: "rgba(92,107,192,0.1)" }}><IcoRupee /></div>
                <div className="stat-body">
                  <div className="stat-label">Inventory Value</div>
                  <div className="stat-value">₹{stats.totalValue.toLocaleString()}</div>
                  <div className="stat-sub" style={{ color: "#5c6bc0" }}><IcoTrend /> Total worth</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: "#10b981", background: "rgba(16,185,129,0.1)" }}><IcoBox /></div>
                <div className="stat-body">
                  <div className="stat-label">Total Products</div>
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-sub" style={{ color: "#10b981" }}><IcoTrend /> +{products.filter(p => new Date(p.releaseDate) > new Date(Date.now() - 7*24*60*60*1000)).length} new this week</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: "#f59e0b", background: "rgba(245,158,11,0.1)" }}><IcoClock /></div>
                <div className="stat-body">
                  <div className="stat-label">Low Stock</div>
                  <div className="stat-value">{stats.lowStock}</div>
                  <div className="stat-sub" style={{ color: "#f59e0b" }}>Requires attention</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon" style={{ color: "#ef4444", background: "rgba(239,68,68,0.1)" }}><IcoTrash /></div>
                <div className="stat-body">
                  <div className="stat-label">Out of Stock</div>
                  <div className="stat-value">{stats.outOfStock}</div>
                  <div className="stat-sub" style={{ color: "#ef4444" }}>Inactive listings</div>
                </div>
              </div>
            </div>

            <div className="adm-charts">
              <div className="chart-card">
                <div className="chart-card-head">
                  <h2 className="chart-title">Stock Distribution</h2>
                  <span className="chart-badge">Overview</span>
                </div>
                <BarChart data={[
                  { month: "In Stock", value: stats.inStock },
                  { month: "Low Stock", value: stats.lowStock },
                  { month: "Out of Stock", value: stats.outOfStock },
                ]} />
              </div>
              <div className="chart-card">
                <div className="chart-card-head">
                  <h2 className="chart-title">Products by Category</h2>
                  <span className="chart-badge">Live Data</span>
                </div>
                <DonutChart data={categoryStats} total={stats.total} />
              </div>
            </div>
          </div>
        )}

        {active === "products" && (
          <div className="adm-content">
            <div className="adm-card">
              <div className="adm-card-head">
                <h2 className="adm-card-title">
                  All Products <span className="count-pill">{filtered.length}</span>
                </h2>
                <div className="adm-search">
                  <span className="adm-search-icon"><IcoSearch /></span>
                  <input
                    placeholder="Search products..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <table className="adm-table">
                <thead>
                  <tr><th>Product</th><th>Brand</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" style={{textAlign: 'center', padding: '40px'}}>Loading products...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan="7" style={{textAlign: 'center', padding: '40px'}}>No products found.</td></tr>
                  ) : (
                    filtered.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img 
                              src={`${BASE_URL}/product/${p.id}/image`} 
                              alt="" 
                              style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover', background: '#f1f5f9' }}
                              onError={(e) => e.target.src = "https://via.placeholder.com/32"}
                            />
                            <span className="fw-600">{p.name}</span>
                          </div>
                        </td>
                        <td>{p.brand}</td>
                        <td><span className="cat-tag">{p.category || "N/A"}</span></td>
                        <td className="fw-600">₹{Number(p.price).toLocaleString()}</td>
                        <td className={p.stockQuantity === 0 ? "text-danger" : p.stockQuantity < 10 ? "text-warn" : ""}>{p.stockQuantity}</td>
                        <td><StatusBadge status={p.stockQuantity === 0 ? "out" : p.stockQuantity < 10 ? "low" : "active"} /></td>
                        <td>
                          <div className="action-btns">
                            <button className="act-btn act-edit" title="Edit" onClick={() => navigate(`/update-product/${p.id}`)}>
                              <IcoEdit />
                            </button>
                            <button className="act-btn act-del" title="Delete" onClick={() => setDeleteId(p.id)}>
                              <IcoTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-icon">🗑️</div>
            <h3>Delete Product?</h3>
            <p>This action cannot be undone. The product will be permanently removed from your store.</p>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="modal-confirm" onClick={() => handleDelete(deleteId)}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`adm-toast adm-toast-${toast.type}`}>
          {toast.type === "success" ? "✓ " : "ℹ "}{toast.msg}
        </div>
      )}
    </div>
  );
}
