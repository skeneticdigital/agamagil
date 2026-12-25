import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Images, Pencil } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../config/siteConfig';
import AdminImageSlider from '../../components/admin/AdminImageSlider';

export default function AdminProductPreviewPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { products } = useStore();

  const selectedProduct = useMemo(() => {
    if (productId) return products.find((p) => p.id === productId) || null;
    return products[0] || null;
  }, [products, productId]);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  if (!selectedProduct) {
    return (
      <div className="admin-card">
        <h2>No product found to preview</h2>
        <Link to="/admin/products" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={15} />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const gallery = (
    Array.isArray(selectedProduct.gallery) && selectedProduct.gallery.length > 0
      ? selectedProduct.gallery
      : [selectedProduct.image]
  )
    .filter(Boolean)
    .slice(0, 4);

  const variants = Array.isArray(selectedProduct.variants) ? selectedProduct.variants : [];
  const totalStock = variants.reduce(
    (sum, v) => sum + (typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10),
    0
  );

  return (
    <div className="admin-section">
      <div className="admin-toolbar">
        <Link to="/admin/products" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Products</span>
        </Link>

        <select
          className="form-input admin-select"
          value={selectedProduct.id}
          onChange={(e) => {
            setSelectedVariantIdx(0);
            navigate(`/admin/preview/${e.target.value}`);
          }}
          aria-label="Choose product to preview"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Link to={`/admin/gallery/${selectedProduct.id}`} className="btn btn-secondary">
            <Images size={15} />
            <span>Manage Images</span>
          </Link>
          <Link to={`/admin/products/${selectedProduct.id}/edit`} className="btn btn-primary">
            <Pencil size={15} />
            <span>Edit Product</span>
          </Link>
        </div>
      </div>

      {/* Standalone Storefront-Style Full Product Preview (Reference Screenshot Style) */}
      <div className="adm-preview-sheet">
        <div className="adm-preview-sheet__grid">
          <div className="adm-preview-sheet__media">
            <AdminImageSlider images={gallery} alt={selectedProduct.name} />
          </div>

          <div className="adm-preview-sheet__info">
            <span className="eyebrow">{selectedProduct.category}</span>
            <h2 className="adm-preview-sheet__title">{selectedProduct.name}</h2>
            {selectedProduct.tamilName && (
              <p className="adm-preview-sheet__tamil">{selectedProduct.tamilName}</p>
            )}
            {selectedProduct.description && (
              <p className="adm-preview-sheet__desc">{selectedProduct.description}</p>
            )}

            <div className="adm-preview-meta-row">
              {selectedProduct.unit && (
                <span className="admin-count-badge">Unit: {selectedProduct.unit}</span>
              )}
              <span
                className={`admin-count-badge tabular-nums ${
                  totalStock <= 0
                    ? 'admin-stock-out'
                    : totalStock <= 5
                      ? 'admin-stock-low'
                      : ''
                }`}
              >
                {totalStock <= 0
                  ? 'Sold Out'
                  : totalStock <= 5
                    ? `Only ${totalStock} left`
                    : `${totalStock} in stock`}
              </span>
            </div>

            <div className="admin-preview-variants">
              {variants.map((v, i) => {
                const st = typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10;
                const active = i === selectedVariantIdx;
                return (
                  <button
                    key={v.id || i}
                    type="button"
                    className={`admin-preview-variant adm-preview-variant-btn ${active ? 'is-active' : ''} ${st <= 0 ? 'is-soldout' : ''}`}
                    onClick={() => setSelectedVariantIdx(i)}
                  >
                    <div style={{ textAlign: 'left' }}>
                      <strong>{v.label}</strong>
                      {v.unitNote && <div className="admin-muted">{v.unitNote}</div>}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong className="tabular-nums">{formatPrice(Number(v.price) || 0)}</strong>
                      <div className={st <= 0 ? 'admin-stock-out' : st <= 5 ? 'admin-stock-low' : 'admin-muted'}>
                        {st <= 0 ? 'Sold Out' : st <= 5 ? `Only ${st} left` : `${st} in stock`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedProduct.unitNote && (
              <p className="admin-muted" style={{ marginTop: '0.85rem' }}>
                <strong>Unit Note:</strong> {selectedProduct.unitNote}
              </p>
            )}

            {(selectedProduct.ingredients ||
              selectedProduct.shelfLife ||
              selectedProduct.storage ||
              (Array.isArray(selectedProduct.customInfo) && selectedProduct.customInfo.length > 0)) && (
              <div className="admin-preview-details">
                {selectedProduct.ingredients && (
                  <p><strong>Ingredients:</strong> {selectedProduct.ingredients}</p>
                )}
                {selectedProduct.shelfLife && (
                  <p><strong>Shelf Life:</strong> {selectedProduct.shelfLife}</p>
                )}
                {selectedProduct.storage && (
                  <p><strong>Storage:</strong> {selectedProduct.storage}</p>
                )}
                {Array.isArray(selectedProduct.customInfo) &&
                  selectedProduct.customInfo.map((box, idx) =>
                    box.title || box.content ? (
                      <p key={idx}>
                        <strong>{box.title || 'Info'}:</strong> {box.content}
                      </p>
                    ) : null
                  )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
