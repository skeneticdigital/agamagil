import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderTree, Images, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../config/siteConfig';

export default function AdminDashboardPage() {
  const { products, categories, faqs, invoices } = useStore();
  const [salesFilter, setSalesFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredInvoices = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return invoices.filter((inv) => {
      const d = new Date(inv.createdAt);
      if (Number.isNaN(d.getTime())) return true;
      if (salesFilter === 'today') return d >= startOfToday;
      if (salesFilter === 'week') {
        const weekAgo = new Date(startOfToday);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return d >= weekAgo;
      }
      if (salesFilter === 'month') {
        return d >= new Date(now.getFullYear(), now.getMonth(), 1);
      }
      if (salesFilter === 'custom') {
        if (startDate && d < new Date(startDate)) return false;
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (d > end) return false;
        }
      }
      return true;
    });
  }, [invoices, salesFilter, startDate, endDate]);

  return (
    <div className="admin-section">
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">Total Products</span>
          <strong className="admin-kpi-card__value tabular-nums">{products.length}</strong>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">Categories</span>
          <strong className="admin-kpi-card__value tabular-nums">{categories.length}</strong>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-card__label">Straight Answers FAQs</span>
          <strong className="admin-kpi-card__value tabular-nums">{faqs.length}</strong>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Sales &amp; Invoices Filter</h2>
            <p className="admin-muted">
              {filteredInvoices.length} order(s) · Total:{' '}
              <strong className="tabular-nums">
                {formatPrice(filteredInvoices.reduce((s, inv) => s + (Number(inv.total) || 0), 0))}
              </strong>
            </p>
          </div>
          <Link to="/admin/invoices" className="btn btn-secondary">
            View Invoices ({filteredInvoices.length})
          </Link>
        </div>

        <div className="admin-sales-filters">
          {[
            { id: 'all', label: 'All' },
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'custom', label: 'Custom Range' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`btn ${salesFilter === f.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSalesFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
          {salesFilter === 'custom' && (
            <div className="admin-date-range">
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
              />
              <span className="admin-muted">to</span>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
              />
            </div>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__head">
          <h2>Quick Actions</h2>
        </div>
        <div className="admin-quick-actions">
          <Link to="/admin/products/add" className="btn btn-primary">
            <Plus size={15} />
            <span>Add New Product</span>
          </Link>
          <Link to="/admin/gallery" className="btn btn-secondary">
            <Images size={15} />
            <span>Product Gallery</span>
          </Link>
          <Link to="/admin/categories" className="btn btn-secondary">
            <FolderTree size={15} />
            <span>Manage Categories</span>
          </Link>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card__head">
          <h2>Products by Category</h2>
        </div>
        <div className="admin-cat-summary">
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.name).length;
            return (
              <div key={cat.id} className="admin-cat-summary__row">
                <div>
                  <Link to={`/admin/products?category=${encodeURIComponent(cat.name)}`}>
                    <strong>{cat.name}</strong>
                  </Link>
                  {cat.tamil && <span className="admin-muted"> · {cat.tamil}</span>}
                </div>
                <span className="admin-count-badge tabular-nums">{count} products</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
