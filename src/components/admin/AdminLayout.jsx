import { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ExternalLink,
  Eye,
  FileText,
  FolderTree,
  HelpCircle,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Package,
  PlusSquare,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { IMAGES } from '../../config/images';
import '../../pages/AdminPage.css';

const ADMIN_USER = 'agamagil@2026';

export default function AdminLayout({ title, onLogout, toast, children }) {
  const navigate = useNavigate();
  const { products, trashedProducts, invoices, categories, faqs, resetStore } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const lowStockAlerts = useMemo(() => {
    const alerts = [];
    for (const p of products) {
      const stocks = (p.variants || []).map((v) =>
        typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10
      );
      const total = stocks.length > 0 ? stocks.reduce((a, b) => a + b, 0) : 10;
      if (total <= 5) {
        alerts.push({ id: p.id, name: p.name, total });
      }
    }
    return alerts;
  }, [products]);

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/categories', label: `Categories (${categories.length})`, icon: FolderTree },
    { to: '/admin/products', label: `Products (${products.length})`, icon: Package },
    { to: '/admin/products/add', label: 'Add New Product', icon: PlusSquare },
    { to: '/admin/gallery', label: 'Product Gallery', icon: Images },
    { to: '/admin/preview', label: 'Product Preview', icon: Eye },
    { to: '/admin/manage', label: 'Manage Products', icon: ListChecks },
    { to: '/admin/trash', label: `Trash (${trashedProducts.length})`, icon: Trash2 },
    { to: '/admin/invoices', label: `Invoices (${invoices.length})`, icon: FileText },
    { to: '/admin/faqs', label: `FAQs (${faqs.length})`, icon: HelpCircle },
  ];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar__top">
          <div className="admin-sidebar__brand">
            <img
              src={IMAGES.brand.logoTransparent}
              alt="Agamagil"
              className="admin-sidebar__logo"
            />
            <div>
              <p className="admin-sidebar__name">Agamagil</p>
              <p className="admin-sidebar__role">Admin Panel</p>
            </div>
          </div>
          <button
            type="button"
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `admin-nav__item ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={17} strokeWidth={1.75} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__foot">
          <Link to="/" target="_blank" rel="noopener noreferrer" className="admin-nav__item">
            <ExternalLink size={16} strokeWidth={1.75} />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            className="admin-nav__item"
            onClick={() => {
              if (window.confirm('Reset all products, categories, and FAQs to defaults?')) {
                resetStore();
              }
            }}
          >
            <RotateCcw size={16} strokeWidth={1.75} />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            className="admin-nav__item admin-nav__item--logout"
            onClick={onLogout}
          >
            <LogOut size={16} strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <h1 className="admin-topbar__title">{title}</h1>
          </div>

          <div
            className="admin-topbar__right"
            style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
          >
            <button
              type="button"
              className="admin-notif-btn"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`Low stock alerts: ${lowStockAlerts.length}`}
              title="Low stock alerts"
            >
              <Bell size={18} strokeWidth={1.8} />
              {lowStockAlerts.length > 0 && (
                <span className="admin-notif-badge tabular-nums">{lowStockAlerts.length}</span>
              )}
            </button>

            {notifOpen && (
              <div className="admin-notif-dropdown" role="region" aria-label="Low stock notifications">
                <div className="admin-notif-dropdown__head">
                  <strong>Stock Alerts ({lowStockAlerts.length})</strong>
                  <button type="button" onClick={() => setNotifOpen(false)} aria-label="Close alerts">
                    <X size={15} />
                  </button>
                </div>
                {lowStockAlerts.length === 0 ? (
                  <p className="admin-muted" style={{ padding: '0.75rem' }}>
                    All products are well stocked.
                  </p>
                ) : (
                  <ul className="admin-notif-list">
                    {lowStockAlerts.map((a) => (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate(`/admin/products/${a.id}/edit`);
                          }}
                        >
                          <span>{a.name}</span>
                          <span className={a.total <= 0 ? 'admin-stock-out' : 'admin-stock-low'}>
                            {a.total <= 0 ? 'Sold out' : `Only ${a.total} left`}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <span className="admin-user-pill">{ADMIN_USER}</span>
          </div>
        </header>

        {toast && (
          <div className="admin-toast" role="status">
            {toast}
          </div>
        )}

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
