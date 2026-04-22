import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./UpdateProduct.css"; // Reuse same styling as UpdateProduct

/* ── Reusable field with icon ── */
const Field = ({ label, icon, children, hint }) => (
  <div className="up-field">
    <label className="up-label">{label}</label>
    <div className="up-input-wrap">
      {icon && <span className="up-input-icon">{icon}</span>}
      {children}
    </div>
    {hint && <div className="up-field-footer"><span className="up-char">{hint}</span></div>}
  </div>
);

/* ── SVG icons ── */
const IconText  = () => <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 8h8M2 12h10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const IconBrand = () => <svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3"/><path d="M8 5v3l2 2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const IconBox   = () => <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="6" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M5 6V4a3 3 0 016 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const IconCal   = () => <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M5 1.5v3M11 1.5v3M2 7h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const IconDesc  = () => <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 7h12M2 10h8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const IconSave  = () => <svg viewBox="0 0 20 20" fill="none"><path d="M16.5 5.5l-9 9L3 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconCheck = () => <svg viewBox="0 0 20 20" fill="none"><path d="M4 10l5 5 7-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconUp    = () => <svg viewBox="0 0 20 20" fill="none"><path d="M10 3v10M6 7l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 14v1a2 2 0 002 2h10a2 2 0 002-2v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
const IconBack  = () => <svg viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconCat   = () => <svg viewBox="0 0 16 16" fill="none"><path d="M3 3h10v10H3z" stroke="currentColor" strokeWidth="1.3"/><path d="M3 7h10M7 3v10" stroke="currentColor" strokeWidth="1.3"/></svg>;

const MAX_DESC = 300;
const BASE_URL = "http://localhost:8080/api";

const AddProduct = () => {
  const navigate = useNavigate();
  const { token, isAdmin } = useAuth();

  const [product, setProduct] = useState({
    name: "", brand: "", description: "",
    price: "", stockQuantity: "", releaseDate: new Date().toISOString().split('T')[0],
    category: "Electronics"
  });
  const [image,   setImage]   = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    if (!isAdmin) navigate("/products");
  }, [isAdmin, navigate]);

  const handleChange = (e) =>
    setProduct((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
        setError("Please upload a product image");
        return;
    }
    setSaving(true);
    setError(null);

    const formData = new FormData();
    // Using string as requested by the controller: @RequestPart("product") String productJson
    formData.append("product", JSON.stringify(product));
    formData.append("image", image);

    try {
      await axios.post(`${BASE_URL}/admin/product`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`
        },
      });
      setSuccess(true);
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data || "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  const descLen = product.description?.length || 0;

  return (
    <div className="up-page">
      <div className="up-left">
        <div className="up-glow-blue" />
        <div className="up-glow-green" />

        <nav className="up-nav">
          <span className="up-logo">StoreAdmin</span>
          <button type="button" className="up-back-btn" onClick={() => navigate(-1)}>
            <IconBack /> Back
          </button>
        </nav>

        <div className="up-img-section">
          <div className="up-img-frame" onClick={() => fileRef.current?.click()}>
            <div className="up-img-ring" />
            <div className="up-img-ring-2" />
            <div className="up-img-circle">
              {preview
                ? <img src={preview} alt="Product preview" />
                : <div className="up-img-empty"><IconUp /><span>No Image</span></div>
              }
            </div>
            <div className="up-img-overlay">
              <IconUp /><span>Upload Photo</span>
            </div>
          </div>
          <p className="up-img-hint">Click to upload product image</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="up-file-hidden"
            onChange={handleImageChange}
            required
          />
        </div>

        <div className="up-left-deco">
          <p className="up-deco-eye">New Item</p>
          <p className="up-deco-text">Add<br/>Product</p>
        </div>
      </div>

      <div className="up-right">
        <header className="up-form-header">
          <div className="up-step">
            <span className="up-step-dot" />
            <span className="up-step-label">Creating New Product</span>
          </div>
          <h1 className="up-form-title">
            New <span>Inventory</span>
          </h1>
          <p className="up-form-sub">
            Enter the details for your new product. All fields are required.
          </p>
        </header>

        <div className="up-divider" />

        {error && <div style={{ color: '#ef4444', background: '#fee2e2', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px', fontWeight: '600' }}>⚠️ {error}</div>}

        <form className="up-form" onSubmit={handleSubmit}>
          <div className="up-row">
            <Field label="Product Name" icon={<IconText />}>
              <input className="up-input" type="text" name="name"
                placeholder="e.g. Wireless Headphones"
                value={product.name} onChange={handleChange} required />
            </Field>
            <Field label="Brand" icon={<IconBrand />}>
              <input className="up-input" type="text" name="brand"
                placeholder="e.g. SoundLab"
                value={product.brand} onChange={handleChange} required />
            </Field>
          </div>

          <div className="up-row">
            <Field label="Price (₹)">
              <span className="up-price-sym">₹</span>
              <input className="up-input up-input-price" type="number" name="price"
                placeholder="2499"
                value={product.price} onChange={handleChange} required />
            </Field>
            <Field label="Stock Quantity" icon={<IconBox />}>
              <input className="up-input" type="number" name="stockQuantity"
                placeholder="50"
                value={product.stockQuantity} onChange={handleChange} required />
            </Field>
          </div>

          <div className="up-row">
             <Field label="Category" icon={<IconCat />}>
                <select className="up-input" name="category" value={product.category} onChange={handleChange} style={{ appearance: 'none', background: 'transparent' }}>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home">Home</option>
                    <option value="Sports">Sports</option>
                    <option value="Others">Others</option>
                </select>
            </Field>
            <Field label="Release Date" icon={<IconCal />}>
              <input className="up-input" type="date" name="releaseDate"
                value={product.releaseDate} onChange={handleChange} required />
            </Field>
          </div>

          <div className="up-row up-row-single">
            <Field
              label="Description"
              icon={<IconDesc />}
              hint={`${descLen} / ${MAX_DESC}`}
            >
              <textarea
                className="up-input up-textarea"
                name="description"
                placeholder="Describe your product in a few sentences…"
                maxLength={MAX_DESC}
                value={product.description}
                onChange={handleChange}
                required
              />
            </Field>
          </div>

          <div className="up-actions">
            <button
              type="submit"
              className={`up-submit ${saving ? "saving" : ""} ${success ? "success" : ""}`}
              disabled={saving || success}
            >
              {success ? (
                <><IconCheck /> Product Added!</>
              ) : saving ? (
                <><span className="up-spinner" /> Saving…</>
              ) : (
                <><IconSave /> Create Product</>
              )}
            </button>
            <button
              type="button"
              className="up-reset"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
