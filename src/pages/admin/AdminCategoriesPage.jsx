import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminCategoriesPage({ onToast }) {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', tamil: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.tamil || '').toLowerCase().includes(q)
    );
  }, [categories, search]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCategory(editingId, {
        name: form.name.trim(),
        tamil: form.tamil.trim(),
        description: form.description.trim(),
      });
      onToast?.('Category updated.');
    } else {
      addCategory({
        id: slugify(form.name) || `cat-${Date.now()}`,
        name: form.name.trim(),
        tamil: form.tamil.trim(),
        description: form.description.trim(),
      });
      onToast?.('Category added.');
    }
    setForm({ name: '', tamil: '', description: '' });
    setEditingId(null);
  };

  return (
    <div className="admin-section">
      <form className="admin-card" onSubmit={handleSave}>
        <div className="admin-card__head">
          <h2>{editingId ? 'Edit Category' : 'Add New Category'}</h2>
        </div>
        <div className="admin-form-grid">
          <div className="form-field">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Traditional Millets"
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Tamil Name (optional)</label>
            <input
              type="text"
              className="form-input"
              value={form.tamil}
              onChange={(e) => setForm({ ...form, tamil: e.target.value })}
              placeholder="e.g. சிறுதானியங்கள்"
            />
          </div>
        </div>
        <div className="admin-editor__foot">
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm({ name: '', tamil: '', description: '' });
              }}
            >
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Category' : 'Add Category'}
          </button>
        </div>
      </form>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} />
          <input
            type="text"
            className="form-input admin-search-input"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-cat-summary">
          {filtered.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <div key={cat.id} className="admin-cat-summary__row">
                <div>
                  <Link
                    to={`/admin/products?category=${encodeURIComponent(cat.name)}`}
                    style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
                  >
                    <strong>{cat.name}</strong>
                  </Link>
                  {cat.tamil && <span className="admin-muted"> · {cat.tamil}</span>}
                </div>
                <div className="admin-row-actions">
                  <Link
                    to={`/admin/products?category=${encodeURIComponent(cat.name)}`}
                    className="admin-count-badge tabular-nums"
                  >
                    {count} {count === 1 ? 'product' : 'products'}
                  </Link>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => {
                      setEditingId(cat.id);
                      setForm({
                        name: cat.name,
                        tamil: cat.tamil || '',
                        description: cat.description || '',
                      });
                    }}
                    title="Edit category"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn admin-icon-btn--danger"
                    onClick={() => {
                      if (window.confirm(`Delete category "${cat.name}"?`)) {
                        deleteCategory(cat.id);
                        onToast?.('Category deleted.');
                      }
                    }}
                    title="Delete category"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
