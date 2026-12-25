import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Images, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../config/siteConfig';

export default function AdminProductsListPage({ onToast }) {
  const { products, categories, deleteProduct } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState(initialCat);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = catFilter === 'All' || p.category === catFilter;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.tamilName || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, search, catFilter]);

  const handleCatChange = (next) => {
    setCatFilter(next);
    if (next === 'All') setSearchParams({});
    else setSearchParams({ category: next });
  };

  return (
    <div className="admin-section">
      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <Search size={16} />
          <input
            type="text"
            className="form-input admin-search-input"
            placeholder="Search products by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-input admin-select"
          value={catFilter}
          onChange={(e) => handleCatChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <Link to="/admin/products/add" className="btn btn-primary">
          <Plus size={15} />
          <span>Add New Product</span>
        </Link>
      </div>

      <div className="admin-card admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Unit</th>
              <th>Starting Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }} className="admin-muted">
                  No products found.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const vars = Array.isArray(p.variants) ? p.variants : [];
                const totalStock = vars.reduce(
                  (sum, v) =>
                    sum + (typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10),
                  0
                );
                const startPrice =
                  vars.length > 0 ? Math.min(...vars.map((v) => Number(v.price) || 0)) : 0;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-prod-cell">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="admin-prod-thumb" />
                        ) : (
                          <span className="admin-prod-thumb" style={{ background: 'var(--color-bg)' }} />
                        )}
                        <div>
                          <strong>{p.name}</strong>
                          {p.tamilName && <div className="admin-muted">{p.tamilName}</div>}
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>{p.unit || vars[0]?.label || 'g'}</td>
                    <td className="tabular-nums"><strong>{formatPrice(startPrice)}</strong></td>
                    <td>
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
                          ? 'Sold out'
                          : totalStock <= 5
                            ? `Only ${totalStock} left`
                            : `${totalStock} in stock`}
                      </span>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link
                          to={`/admin/gallery/${p.id}`}
                          className="admin-icon-btn"
                          title="View / Edit Images"
                        >
                          <Images size={15} />
                        </Link>
                        <Link
                          to={`/admin/preview/${p.id}`}
                          className="admin-icon-btn"
                          title="Preview Product"
                        >
                          <Eye size={15} />
                        </Link>
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="admin-icon-btn"
                          title="Edit Product"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => {
                            if (window.confirm(`Move "${p.name}" to Trash? You can recover it later.`)) {
                              deleteProduct(p.id);
                              onToast?.(`Moved "${p.name}" to Trash.`);
                            }
                          }}
                          title="Delete Product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
