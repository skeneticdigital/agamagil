import { useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { IMAGES } from '../../config/images';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminDashboardPage from './AdminDashboardPage';
import AdminCategoriesPage from './AdminCategoriesPage';
import AdminProductsListPage from './AdminProductsListPage';
import AdminProductFormPage from './AdminProductFormPage';
import AdminGalleryPage from './AdminGalleryPage';
import AdminGalleryDetailPage from './AdminGalleryDetailPage';
import AdminProductPreviewPage from './AdminProductPreviewPage';
import '../AdminPage.css';
import './AdminPages.css';

const ADMIN_USER = 'agamagil@2026';
const ADMIN_PASS = 'Agamagil#2026';
const AUTH_KEY = 'agamagil_admin_auth_v1';

export default function AdminRouter() {
  const [isAuthed, setIsAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const u = loginUser.trim().toLowerCase();
    const p = loginPass.trim();
    if (u === ADMIN_USER.toLowerCase() && p === ADMIN_PASS) {
      setIsAuthed(true);
      setLoginError('');
      try {
        sessionStorage.setItem(AUTH_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      setLoginError('Invalid username or password. Please check your credentials.');
    }
  };

  const handleLogout = () => {
    setIsAuthed(false);
    setLoginUser('');
    setLoginPass('');
    setLoginError('');
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  };

  if (!isAuthed) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-media" aria-hidden="true">
          <img src={IMAGES.about.craft} alt="" className="admin-login-media__img" />
          <div className="admin-login-media__overlay">
            <span className="admin-login-media__eyebrow">இயற்கையின் உண்மை சுவை</span>
            <p className="admin-login-media__tagline">
              CRAFTED WITH <span>PURITY</span>
            </p>
          </div>
        </div>

        <div className="admin-login-panel">
          <div className="admin-login-card">
            <img
              src={IMAGES.brand.logoTransparent}
              alt="Agamagil"
              className="admin-login-logo"
            />
            <span className="eyebrow">Agamagil Store Control</span>
            <h1 className="admin-login-title">Admin Sign In</h1>

            <form className="admin-login-form" onSubmit={handleLogin} autoComplete="off">
              <div className="form-field">
                <label htmlFor="admin-user" className="form-label">Username</label>
                <input
                  id="admin-user"
                  name="agamagil_admin_user"
                  type="text"
                  className="form-input"
                  autoComplete="off"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Enter admin username"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="admin-pass" className="form-label">Password</label>
                <div className="admin-pass-wrap">
                  <input
                    id="admin-pass"
                    type={showPass ? 'text' : 'password'}
                    className="form-input admin-pass-input"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter admin password"
                    required
                  />
                  <button
                    type="button"
                    className="admin-pass-toggle"
                    onClick={() => setShowPass((prev) => !prev)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={17} strokeWidth={1.7} /> : <Eye size={17} strokeWidth={1.7} />}
                  </button>
                </div>
              </div>

              {loginError && <p className="form-error" role="alert">{loginError}</p>}

              <button type="submit" className="btn btn-primary btn-full">
                <Lock size={15} strokeWidth={1.8} />
                <span>Sign In to Admin Panel</span>
              </button>
            </form>

            <Link to="/" className="admin-back-link">
              ← Return to Agamagil Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        index
        element={
          <AdminLayout title="Dashboard" onLogout={handleLogout} toast={toast}>
            <AdminDashboardPage />
          </AdminLayout>
        }
      />
      <Route
        path="categories"
        element={
          <AdminLayout title="Categories" onLogout={handleLogout} toast={toast}>
            <AdminCategoriesPage onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="products"
        element={
          <AdminLayout title="Products" onLogout={handleLogout} toast={toast}>
            <AdminProductsListPage onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="manage"
        element={
          <AdminLayout title="Manage Products" onLogout={handleLogout} toast={toast}>
            <AdminProductsListPage onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="products/add"
        element={
          <AdminLayout title="Add New Product" onLogout={handleLogout} toast={toast}>
            <AdminProductFormPage mode="add" onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="products/:productId/edit"
        element={
          <AdminLayout title="Edit Product" onLogout={handleLogout} toast={toast}>
            <AdminProductFormPage mode="edit" onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="gallery"
        element={
          <AdminLayout title="Product Gallery" onLogout={handleLogout} toast={toast}>
            <AdminGalleryPage />
          </AdminLayout>
        }
      />
      <Route
        path="gallery/:productId"
        element={
          <AdminLayout title="Edit Product Images" onLogout={handleLogout} toast={toast}>
            <AdminGalleryDetailPage onToast={showToast} />
          </AdminLayout>
        }
      />
      <Route
        path="preview"
        element={
          <AdminLayout title="Product Preview" onLogout={handleLogout} toast={toast}>
            <AdminProductPreviewPage />
          </AdminLayout>
        }
      />
      <Route
        path="preview/:productId"
        element={
          <AdminLayout title="Product Preview" onLogout={handleLogout} toast={toast}>
            <AdminProductPreviewPage />
          </AdminLayout>
        }
      />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
