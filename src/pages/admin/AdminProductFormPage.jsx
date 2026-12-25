import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Star, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../config/siteConfig';

const UNIT_OPTIONS = [
  { value: 'g', label: 'Gram (g)' },
  { value: 'kg', label: 'Kilogram (kg)' },
  { value: 'ml', label: 'Millilitre (ml)' },
  { value: 'L', label: 'Litre (L)' },
  { value: 'pcs', label: 'Piece' },
  { value: 'other', label: 'Other' },
];

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeUnitNote(label, price) {
  const num = Number(price);
  const clean = String(label || '').trim();
  if (!clean || Number.isNaN(num) || num <= 0) return '';
  return `${formatPrice(num)} per ${clean}`;
}

export default function AdminProductFormPage({ mode = 'add', onToast }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products, categories, addProduct, updateProduct } = useStore();

  const existing = mode === 'edit' ? products.find((p) => p.id === productId) : null;

  const [name, setName] = useState('');
  const [tamilName, setTamilName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Oils & Ghee');
  const [description, setDescription] = useState('');

  // STRICT ORDER: 1. UNIT -> 2. PACK/VOLUME OPTIONS -> 3. PRICE LIST -> 4. UNIT NOTE
  const [unit, setUnit] = useState('g');
  const [customUnit, setCustomUnit] = useState('');
  const [volumes, setVolumes] = useState([
    { id: `var-${Date.now()}-1`, label: '100 g', price: '', stock: 10 },
  ]);
  const [unitNote, setUnitNote] = useState('');

  // Up to 4 Product Images
  const [images, setImages] = useState([]);

  // Optional Future Information (never required)
  const [ingredients, setIngredients] = useState('');
  const [shelfLife, setShelfLife] = useState('');
  const [storage, setStorage] = useState('');
  const [customInfo, setCustomInfo] = useState([]);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && existing) {
      setName(existing.name || '');
      setTamilName(existing.tamilName || '');
      setCategory(existing.category || categories[0]?.name || 'Oils & Ghee');
      setDescription(existing.description || '');
      const knownUnit = UNIT_OPTIONS.some((u) => u.value === existing.unit);
      setUnit(knownUnit ? existing.unit : existing.unit ? 'other' : 'g');
      setCustomUnit(knownUnit ? '' : existing.unit || '');
      setUnitNote(existing.unitNote || '');
      setVolumes(
        Array.isArray(existing.variants) && existing.variants.length > 0
          ? existing.variants.map((v) => ({
              id: v.id || `var-${Date.now()}-${Math.random()}`,
              label: v.label || '',
              price: v.price ?? '',
              stock: typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10,
            }))
          : [{ id: `var-${Date.now()}`, label: '100 g', price: '', stock: 10 }]
      );
      const gal = (
        Array.isArray(existing.gallery) && existing.gallery.length > 0
          ? existing.gallery
          : [existing.image]
      )
        .filter(Boolean)
        .slice(0, 4);
      setImages(gal);
      setIngredients(existing.ingredients || '');
      setShelfLife(existing.shelfLife || '');
      setStorage(existing.storage || '');
      setCustomInfo(Array.isArray(existing.customInfo) ? existing.customInfo : []);
    }
  }, [mode, existing, categories]);

  if (mode === 'edit' && !existing) {
    return (
      <div className="admin-card">
        <h2>Product not found</h2>
        <p className="admin-muted" style={{ marginTop: '0.4rem' }}>
          Unable to locate the requested product in the database.
        </p>
        <Link to="/admin/products" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={15} />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const readFile = (file) =>
    new Promise((resolve, reject) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        reject(new Error(`"${file.name}" must be JPG, JPEG, PNG, or WEBP.`));
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        reject(new Error(`"${file.name}" exceeds 5MB limit.`));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
      reader.readAsDataURL(file);
    });

  const handleUploadSlot = async (slotIdx, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const url = await readFile(file);
      setImages((prev) => {
        const next = [...prev];
        next[slotIdx] = url;
        return next.filter(Boolean).slice(0, 4);
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBulkPick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    const remaining = Math.max(0, 4 - images.length);
    if (remaining === 0) {
      setError('Maximum 4 images allowed per product.');
      return;
    }
    setError('');
    try {
      const uploaded = await Promise.all(files.slice(0, remaining).map(readFile));
      setImages((prev) => [...prev, ...uploaded].slice(0, 4));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetMain = (idx) => {
    if (idx === 0) return;
    setImages((prev) => [prev[idx], ...prev.filter((_, i) => i !== idx)]);
  };

  const handleRemoveImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddVolume = () => {
    const activeUnit = unit === 'other' ? customUnit.trim() || 'unit' : unit;
    setVolumes((prev) => [
      ...prev,
      { id: `var-${Date.now()}`, label: `100 ${activeUnit}`, price: '', stock: 10 },
    ]);
  };

  const handleVolumeChange = (idx, field, val) => {
    setVolumes((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: val } : v)));
  };

  const handleRemoveVolume = (idx) => {
    setVolumes((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const handleAddCustomInfo = () => {
    setCustomInfo((prev) => [...prev, { title: '', content: '' }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter a product name.');
      return;
    }
    const cleanVolumes = volumes
      .filter((v) => String(v.label || '').trim())
      .map((v, i) => {
        const stockNum = v.stock === '' ? 0 : Math.max(0, Math.floor(Number(v.stock) || 0));
        const priceNum = v.price === '' ? 0 : Math.max(0, Number(v.price) || 0);
        return {
          id: v.id || `var-${Date.now()}-${i}`,
          label: String(v.label).trim(),
          price: priceNum,
          stock: stockNum,
          inStock: stockNum > 0,
          unitNote: makeUnitNote(v.label, priceNum),
        };
      });

    if (cleanVolumes.length === 0) {
      setError('Please add at least one pack / volume option.');
      return;
    }

    setSaving(true);
    const activeUnit = unit === 'other' ? customUnit.trim() || 'g' : unit;
    const cleanGallery = images.filter(Boolean).slice(0, 4);
    const mainImage = cleanGallery[0] || '';
    const id = mode === 'edit' && existing ? existing.id : `prod-${Date.now()}`;
    const slug = mode === 'edit' && existing ? existing.slug : `${slugify(name)}-${Date.now()}`;

    const payload = {
      ...(existing || {}),
      id,
      slug,
      name: name.trim(),
      tamilName: tamilName.trim(),
      category,
      description: description.trim(),
      unit: activeUnit,
      unitNote: unitNote.trim(),
      image: mainImage,
      gallery: cleanGallery,
      imageAlt: `${name.trim()} — Agamagil ${category}`,
      variants: cleanVolumes,
      ingredients: ingredients.trim(),
      shelfLife: shelfLife.trim(),
      storage: storage.trim(),
      customInfo: customInfo.filter((c) => c.title.trim() || c.content.trim()),
      rating: existing?.rating || 5,
      reviewCount: existing?.reviewCount || 1,
    };

    if (mode === 'edit' && existing) {
      updateProduct(existing.id, payload);
      onToast?.(`Updated "${payload.name}" successfully.`);
    } else {
      addProduct(payload);
      onToast?.(`Added "${payload.name}" to storefront.`);
    }

    setSaving(false);
    navigate(`/admin/preview/${payload.id}`);
  };

  return (
    <form className="admin-section" onSubmit={handleSubmit}>
      <div className="admin-toolbar">
        <Link to="/admin/products" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Products</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Link to="/admin/products" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : mode === 'edit'
                ? 'Save Changes'
                : 'Add Product to Store'}
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-card" style={{ borderColor: '#c62828', color: '#c62828' }} role="alert">
          {error}
        </div>
      )}

      {/* Basic Details */}
      <div className="admin-card">
        <div className="admin-card__head">
          <h2>{mode === 'edit' ? `Edit Product: ${existing.name}` : 'Basic Product Details'}</h2>
        </div>
        <div className="admin-form-grid">
          <div className="form-field">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kangeyam Ghee"
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Tamil Name (optional)</label>
            <input
              type="text"
              className="form-input"
              value={tamilName}
              onChange={(e) => setTamilName(e.target.value)}
              placeholder="e.g. காங்கேயம் நெய்"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Category *</label>
            <select
              className="form-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Short Description (optional)</label>
            <input
              type="text"
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief product description"
            />
          </div>
        </div>
      </div>

      {/* Product Images (Up to 4 Images: Main + 3 Additional) */}
      <div className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Product Images ({images.length} / 4)</h2>
            <p className="admin-muted">
              Supports JPG, JPEG, PNG, and WEBP (max 5MB each). Image 1 is automatically the Main Image.
            </p>
          </div>
          {images.length < 4 && (
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={14} />
              <span>Upload Images</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                onChange={handleBulkPick}
                hidden
              />
            </label>
          )}
        </div>

        <div className="adm-four-grid">
          {[0, 1, 2, 3].map((idx) => {
            const src = images[idx];
            return (
              <div key={idx} className={`adm-four-slot ${idx === 0 && src ? 'is-main' : ''}`}>
                <div className="adm-four-slot__label">
                  {idx === 0 ? 'Image 1 — Main Image' : `Image ${idx + 1} — Additional`}
                </div>
                <div className="adm-four-slot__box">
                  {src ? (
                    <img src={src} alt={`Slot ${idx + 1}`} />
                  ) : (
                    <label className="adm-four-slot__empty">
                      <Upload size={20} />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={(e) => handleUploadSlot(idx, e)}
                        hidden
                      />
                    </label>
                  )}
                </div>
                {src && (
                  <div className="adm-img-slot__btns">
                    {idx !== 0 && (
                      <button
                        type="button"
                        className="adm-mini-btn"
                        onClick={() => handleSetMain(idx)}
                      >
                        <Star size={12} />
                        <span>Set Main</span>
                      </button>
                    )}
                    <label className="adm-mini-btn" style={{ cursor: 'pointer' }}>
                      <span>Replace</span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={(e) => handleUploadSlot(idx, e)}
                        hidden
                      />
                    </label>
                    <button
                      type="button"
                      className="adm-mini-btn adm-mini-btn--danger"
                      onClick={() => handleRemoveImage(idx)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* STRICT FIELD ORDER: 1. UNIT -> 2. PACK/VOLUME OPTIONS -> 3. PRICE LIST -> 4. UNIT NOTE */}
      <div className="admin-card">
        <div className="admin-card__head">
          <h2>Pricing, Unit &amp; Volume Configuration</h2>
        </div>

        {/* 1. UNIT */}
        <div className="adm-strict-step">
          <h3 className="adm-strict-step__title">1. Unit</h3>
          <div className="admin-form-grid">
            <div className="form-field">
              <label className="form-label">Select Unit *</label>
              <select
                className="form-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            {unit === 'other' && (
              <div className="form-field">
                <label className="form-label">Custom Unit Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="e.g. Bottle, Pack, Box"
                />
              </div>
            )}
          </div>
        </div>

        {/* 2. PACK / VOLUME OPTIONS */}
        <div className="adm-strict-step">
          <div className="admin-variants-box__head">
            <h3 className="adm-strict-step__title">2. Pack / Volume Options</h3>
            <button type="button" className="btn btn-secondary" onClick={handleAddVolume}>
              <Plus size={14} />
              <span>Add Volume</span>
            </button>
          </div>
          <div className="admin-variant-list">
            {volumes.map((v, idx) => (
              <div key={v.id} className="adm-vol-edit-row">
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 100 g, 250 ml, 1 kg"
                  value={v.label}
                  onChange={(e) => handleVolumeChange(idx, 'label', e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-icon-btn admin-icon-btn--danger"
                  onClick={() => handleRemoveVolume(idx)}
                  aria-label="Remove volume"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 3. PRICE LIST */}
        <div className="adm-strict-step">
          <h3 className="adm-strict-step__title">3. Price List</h3>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Volume</th>
                  <th>Price (₹)</th>
                  <th>Stock Qty</th>
                  <th>Auto Per-Unit Note</th>
                </tr>
              </thead>
              <tbody>
                {volumes.map((v, idx) => (
                  <tr key={v.id}>
                    <td><strong>{v.label || `Volume ${idx + 1}`}</strong></td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="form-input tabular-nums"
                        placeholder="Price"
                        value={v.price}
                        onChange={(e) => handleVolumeChange(idx, 'price', e.target.value)}
                        required
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="form-input tabular-nums"
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) => handleVolumeChange(idx, 'stock', e.target.value)}
                        required
                      />
                    </td>
                    <td className="admin-muted tabular-nums">
                      {makeUnitNote(v.label, v.price) || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. UNIT NOTE */}
        <div className="adm-strict-step" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <h3 className="adm-strict-step__title">4. Unit Note (optional)</h3>
          <input
            type="text"
            className="form-input"
            value={unitNote}
            onChange={(e) => setUnitNote(e.target.value)}
            placeholder="Optional note about this unit or packing (e.g. Glass jar net weight)"
          />
        </div>
      </div>

      {/* Optional Future Product Information */}
      <div className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Optional Additional Information (Future Ready)</h2>
            <p className="admin-muted">
              All fields below are optional. Empty fields will NOT be shown on the storefront.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleAddCustomInfo}>
            <Plus size={14} />
            <span>Add Custom Box</span>
          </button>
        </div>

        <div className="admin-form-grid">
          <div className="form-field">
            <label className="form-label">Ingredients (optional)</label>
            <input
              type="text"
              className="form-input"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              placeholder="Leave empty if not needed"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Shelf Life (optional)</label>
            <input
              type="text"
              className="form-input"
              value={shelfLife}
              onChange={(e) => setShelfLife(e.target.value)}
              placeholder="e.g. 9 months from packaging"
            />
          </div>
        </div>

        <div className="form-field" style={{ marginTop: '0.85rem' }}>
          <label className="form-label">Storage Instructions (optional)</label>
          <textarea
            className="form-textarea"
            style={{ minHeight: '76px' }}
            value={storage}
            onChange={(e) => setStorage(e.target.value)}
            placeholder="Leave empty if not needed"
          />
        </div>

        {customInfo.map((box, idx) => (
          <div key={idx} className="adm-custom-info-row">
            <input
              type="text"
              className="form-input"
              placeholder="Heading (e.g. Usage Tips)"
              value={box.title}
              onChange={(e) =>
                setCustomInfo((prev) =>
                  prev.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                )
              }
            />
            <input
              type="text"
              className="form-input"
              placeholder="Content"
              value={box.content}
              onChange={(e) =>
                setCustomInfo((prev) =>
                  prev.map((c, i) => (i === idx ? { ...c, content: e.target.value } : c))
                )
              }
            />
            <button
              type="button"
              className="admin-icon-btn admin-icon-btn--danger"
              onClick={() => setCustomInfo((prev) => prev.filter((_, i) => i !== idx))}
              aria-label="Remove custom box"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      <div className="admin-editor__foot">
        <Link to="/admin/products" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving
            ? 'Saving...'
            : mode === 'edit'
              ? 'Save Changes'
              : 'Add Product to Store'}
        </button>
      </div>
    </form>
  );
}
