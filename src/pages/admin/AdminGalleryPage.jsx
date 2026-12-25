import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Image as ImageIcon, Pencil, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function AdminGalleryPage() {
  const { products, categories } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = catFilter === 'All' || p.category === catFilter;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, search, catFilter]);

  return (
    <div className="admin-section">
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} />
          <input
            type="text"
            className="form-input admin-search-input"
            placeholder="Search product galleries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-input admin-select"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="Filter galleries by category"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-card">
          <p className="admin-muted">No product galleries matched your search.</p>
        </div>
      ) : (
        <div className="adm-gallery-grid">
          {filtered.map((p) => {
            const imgs = (Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image]).filter(Boolean);
            return (
              <article key={p.id} className="adm-gallery-card">
                <Link to={`/admin/gallery/${p.id}`} className="adm-gallery-card__media">
                  {imgs[0] ? (
                    <img src={imgs[0]} alt={p.name} loading="lazy" />
                  ) : (
                    <div className="adm-gallery-card__placeholder">
                      <ImageIcon size={28} strokeWidth={1.4} />
                    </div>
                  )}
                  <span className="adm-gallery-card__badge tabular-nums">
                    {imgs.length} / 4 images
                  </span>
                </Link>
                <div className="adm-gallery-card__body">
                  <span className="adm-gallery-card__cat">{p.category}</span>
                  <h3 className="adm-gallery-card__title">{p.name}</h3>
                  <div className="adm-gallery-card__actions">
                    <Link
                      to={`/admin/gallery/${p.id}`}
                      className="btn btn-secondary"
                    >
                      <Eye size={14} />
                      <span>View Images</span>
                    </Link>
                    <Link
                      to={`/admin/gallery/${p.id}`}
                      className="btn btn-primary"
                    >
                      <Pencil size={14} />
                      <span>Edit Images</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
