import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, Star, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import AdminImageSlider from '../../components/admin/AdminImageSlider';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export default function AdminGalleryDetailPage({ onToast }) {
  const { productId } = useParams();
  const { products, updateProduct } = useStore();
  const product = products.find((p) => p.id === productId);

  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    const list = (
      Array.isArray(product.gallery) && product.gallery.length > 0
        ? product.gallery
        : [product.image]
    )
      .filter(Boolean)
      .slice(0, 4);
    setImages(list);
  }, [product]);

  if (!product) {
    return (
      <div className="admin-card">
        <h2>Product not found</h2>
        <p className="admin-muted" style={{ marginTop: '0.5rem' }}>
          The selected product gallery could not be loaded.
        </p>
        <Link to="/admin/gallery" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={15} />
          <span>Back to Gallery</span>
        </Link>
      </div>
    );
  }

  const persistGallery = async (nextGallery, message) => {
    setSaving(true);
    const clean = nextGallery.filter(Boolean).slice(0, 4);
    const mainImage = clean[0] || '';
    setImages(clean);
    updateProduct(product.id, { ...product, image: mainImage, gallery: clean });
    try {
      await fetch(`/api/products/${encodeURIComponent(product.id)}/gallery`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: mainImage, gallery: clean }),
      });
    } catch {
      // Offline fallback already saved via StoreContext
    } finally {
      setSaving(false);
      onToast?.(message);
    }
  };

  const readValidatedFile = (file) =>
    new Promise((resolve, reject) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        reject(new Error(`"${file.name}" is not a supported format. Use JPG, PNG, or WEBP.`));
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        reject(new Error(`"${file.name}" exceeds 5MB limit.`));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
      reader.readAsDataURL(file);
    });

  const handleUploadNew = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const remaining = Math.max(0, 4 - images.length);
    if (remaining === 0) {
      onToast?.('Maximum 4 images allowed per product.');
      return;
    }

    try {
      const uploaded = await Promise.all(files.slice(0, remaining).map(readValidatedFile));
      await persistGallery([...images, ...uploaded], `Added ${uploaded.length} image(s) to ${product.name}.`);
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handleReplaceImage = async (idx, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const url = await readValidatedFile(file);
      const next = images.map((src, i) => (i === idx ? url : src));
      await persistGallery(next, `Replaced Image ${idx + 1}.`);
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handleDeleteImage = async (idx) => {
    if (!window.confirm(`Delete Image ${idx + 1} from "${product.name}"? The product itself will NOT be deleted.`)) {
      return;
    }
    const next = images.filter((_, i) => i !== idx);
    await persistGallery(next, `Removed Image ${idx + 1}.`);
    setActiveIndex(0);
  };

  const handleSetMain = async (idx) => {
    if (idx === 0) return;
    const chosen = images[idx];
    const next = [chosen, ...images.filter((_, i) => i !== idx)];
    await persistGallery(next, 'Updated Main Product Image.');
    setActiveIndex(0);
  };

  const handleMove = async (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    await persistGallery(next, 'Reordered gallery images.');
    setActiveIndex(target);
  };

  return (
    <div className="admin-section">
      <div className="admin-toolbar">
        <Link to="/admin/gallery" className="btn btn-secondary">
          <ArrowLeft size={15} />
          <span>Back to Gallery</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to={`/admin/preview/${product.id}`} className="btn btn-secondary">
            <span>Preview Product</span>
          </Link>
          <Link to={`/admin/products/${product.id}/edit`} className="btn btn-primary">
            <span>Edit Product Details</span>
          </Link>
        </div>
      </div>

      <div className="admin-card adm-gallery-detail-grid">
        <div>
          <AdminImageSlider
            images={images}
            alt={product.name}
            initialIndex={activeIndex}
            onIndexChange={setActiveIndex}
          />
        </div>

        <div className="adm-gallery-detail-side">
          <div>
            <span className="eyebrow">{product.category}</span>
            <h2 className="adm-gallery-detail-title">{product.name}</h2>
            <p className="admin-muted tabular-nums">
              {images.length} / 4 images saved {saving ? '· Saving...' : ''}
            </p>
          </div>

          {images.length < 4 ? (
            <label className="admin-dropzone" style={{ padding: '1.25rem' }}>
              <Upload size={20} />
              <span>Upload image(s) — JPG, PNG, WEBP ({4 - images.length} slot(s) left)</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                onChange={handleUploadNew}
                hidden
              />
            </label>
          ) : (
            <div className="admin-count-badge" style={{ alignSelf: 'flex-start' }}>
              Maximum 4 images reached — replace or delete a slot to upload another.
            </div>
          )}

          <div className="adm-img-slots">
            {[0, 1, 2, 3].map((idx) => {
              const src = images[idx];
              return (
                <div key={idx} className={`adm-img-slot ${idx === 0 && src ? 'is-main' : ''}`}>
                  <div className="adm-img-slot__thumb">
                    {src ? (
                      <img src={src} alt={`Slot ${idx + 1}`} onClick={() => setActiveIndex(idx)} />
                    ) : (
                      <span className="admin-muted">Empty</span>
                    )}
                  </div>
                  <div className="adm-img-slot__info">
                    <strong>{idx === 0 ? 'Image 1 · Main' : `Image ${idx + 1} · Additional`}</strong>
                    {src ? (
                      <div className="adm-img-slot__btns">
                        {idx !== 0 && (
                          <button
                            type="button"
                            className="adm-mini-btn"
                            onClick={() => handleSetMain(idx)}
                            title="Set as Main Image"
                          >
                            <Star size={13} />
                            <span>Set Main</span>
                          </button>
                        )}
                        <label className="adm-mini-btn" style={{ cursor: 'pointer' }}>
                          <Upload size={13} />
                          <span>Replace</span>
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                            onChange={(e) => handleReplaceImage(idx, e)}
                            hidden
                          />
                        </label>
                        {images.length > 1 && (
                          <button
                            type="button"
                            className="adm-mini-btn"
                            onClick={() => handleMove(idx, idx === 0 ? 1 : -1)}
                            title="Reorder"
                          >
                            <ArrowLeftRight size={13} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="adm-mini-btn adm-mini-btn--danger"
                          onClick={() => handleDeleteImage(idx)}
                          title="Delete Image"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : (
                      <label className="adm-mini-btn" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                        <Upload size={13} />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={handleUploadNew}
                          hidden
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
