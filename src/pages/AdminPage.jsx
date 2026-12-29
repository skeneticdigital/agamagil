import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import { IMAGES } from '../config/images';
import AdminImageSlider from '../components/admin/AdminImageSlider';
import './AdminPage.css';

const ADMIN_USER = 'agamagil@2026';
const ADMIN_PASS = 'Agamagil#2026';
const AUTH_KEY = 'agamagil_admin_auth_v1';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function computeUnitNote(label, price) {
  const numPrice = Number(price);
  const raw = String(label || '').trim();
  if (!raw || Number.isNaN(numPrice) || numPrice <= 0) return '';
  return `${formatPrice(numPrice)} per ${raw}`;
}

const WEIGHT_UNITS = [
  'g',
  'kg',
  'mg',
  'ml',
  'L',
  'pcs',
];

function getUnitsForCategory(catName) {
  const lower = String(catName || '').toLowerCase();
  if (lower.includes('oil') || lower.includes('ghee') || lower.includes('liquid')) {
    return ['ml', 'L'];
  }
  return ['g', 'kg', 'mg', 'pcs'];
}

function parseWeightLabel(label) {
  const raw = String(label || '').trim();
  const match = raw.match(/^([\d.]+)\s*(.+)$/);
  if (match) {
    const unitRaw = match[2].trim();
    const matchedUnit = WEIGHT_UNITS.find((u) => u.toLowerCase() === unitRaw.toLowerCase()) || 'g';
    return { amount: match[1], unit: matchedUnit };
  }
  return { amount: raw || '100', unit: 'g' };
}

function createEmptyProduct(defaultCategory) {
  return {
    id: '',
    name: '',
    tamilName: '',
    category: defaultCategory || 'Oils & Ghee',
    image: '',
    gallery: [],
    ingredients: '',
    shelfLife: '',
    storage: '',
    variants: [
      { id: `var-${Date.now()}-1`, label: '100 g', price: '', stock: 10, inStock: true, unitNote: '' },
    ],
  };
}

export default function AdminPage() {
  const {
    products,
    trashedProducts,
    invoices,
    mediaLibrary,
    categories,
    reviews,
    faqs,
    addProduct,
    addProductsBulk,
    updateProduct,
    deleteProduct,
    restoreProduct,
    permanentlyDeleteProduct,
    emptyTrash,
    deleteInvoice,
    addMediaImages,
    deleteMediaImage,
    addCategory,
    updateCategory,
    deleteCategory,
    addReview,
    updateReview,
    deleteReview,
    addFaq,
    updateFaq,
    deleteFaq,
    resetStore,
  } = useStore();

  const [isAuthed, setIsAuthed] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [dragImgIdx, setDragImgIdx] = useState(null);
  const [dragOverImgIdx, setDragOverImgIdx] = useState(null);
  const mainSwipeStartXRef = useRef(null);

  const reorderGallery = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    setEditingProduct((prev) => {
      if (!prev) return prev;
      const arr = [...(prev.gallery || [])];
      if (fromIdx < 0 || fromIdx >= arr.length || toIdx < 0 || toIdx >= arr.length) return prev;
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      return { ...prev, gallery: arr, image: arr[0] || prev.image };
    });
  };

  const swipeMainImage = (dir) => {
    setEditingProduct((prev) => {
      if (!prev) return prev;
      const arr = [...(prev.gallery || [])];
      if (arr.length < 2) return prev;
      if (dir > 0) {
        // Swipe left -> next image becomes Main
        const first = arr.shift();
        arr.push(first);
      } else {
        // Swipe right -> previous (last) image becomes Main
        const last = arr.pop();
        arr.unshift(last);
      }
      return { ...prev, gallery: arr, image: arr[0] || prev.image };
    });
  };
  const [salesFilter, setSalesFilter] = useState('all'); // 'all' | 'today' | 'week' | 'month' | 'custom'
  const [salesStartDate, setSalesStartDate] = useState('');
  const [salesEndDate, setSalesEndDate] = useState('');

  // Dynamic Coupons synced with CartDrawer (localStorage: agamagil_coupons_v1)
  const [coupons, setCoupons] = useState(() => {
    try {
      const raw = localStorage.getItem('agamagil_coupons_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [
      { code: 'AGAMAGIL8', label: 'Extra 8% off on orders above ₹899', type: 'pct', value: 8, min: 899 },
      { code: 'PURE10', label: 'Extra 10% off on orders above ₹1,499', type: 'pct', value: 10, min: 1499 },
    ];
  });
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponMin, setNewCouponMin] = useState('1000');
  const [newCouponPct, setNewCouponPct] = useState('10');

  const saveCouponsList = (next) => {
    setCoupons(next);
    try {
      localStorage.setItem('agamagil_coupons_v1', JSON.stringify(next));
    } catch {}
  };

  // Inventory Transactions Audit Ledger (synced with MySQL /api/inventory/transactions)
  const [invTxList, setInvTxList] = useState(() => {
    try {
      const raw = localStorage.getItem('agamagil_inv_tx_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [adjustTarget, setAdjustTarget] = useState(null); // { product, variant }
  const [adjustType, setAdjustType] = useState('PURCHASE');
  const [adjustQty, setAdjustQty] = useState('10');
  const [adjustNotes, setAdjustNotes] = useState('');

  const recordInventoryAdjustment = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const { product, variant } = adjustTarget;
    const absQty = Math.max(1, Number(adjustQty) || 0);
    const isOut = adjustType === 'DAMAGE' || adjustType === 'SALE' || adjustType === 'PRODUCTION_OUT';
    const delta = isOut ? -absQty : absQty;
    const currentStock = typeof variant.stock === 'number' ? variant.stock : 10;
    const nextStock = Math.max(0, currentStock + delta);

    // Update product variant stock in StoreContext / MySQL
    const nextVariants = (product.variants || []).map((v) =>
      v.id === variant.id ? { ...v, stock: nextStock, inStock: nextStock > 0 } : v
    );
    updateProduct(product.id, { ...product, variants: nextVariants });

    // Record audit ledger entry
    const entry = {
      id: Date.now(),
      product_id: product.id,
      product_name: product.name,
      variant_id: variant.id,
      variant_label: variant.label,
      transaction_type: adjustType,
      quantity_change: delta,
      balance_after: nextStock,
      reference_type: 'MANUAL',
      notes: adjustNotes.trim() || `${adjustType} update`,
      created_at: new Date().toISOString(),
    };
    const nextList = [entry, ...invTxList].slice(0, 200);
    setInvTxList(nextList);
    try {
      localStorage.setItem('agamagil_inv_tx_v1', JSON.stringify(nextList));
    } catch {}

    // Best-effort sync to MySQL backend when running
    try {
      await fetch(`${import.meta.env.VITE_API_URL || ''}/api/inventory/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          variantLabel: variant.label,
          transactionType: adjustType,
          quantityChange: delta,
          notes: entry.notes,
        }),
      });
    } catch {}

    showToast(`${product.name} (${variant.label}) stock updated to ${nextStock}.`);
    setAdjustTarget(null);
    setAdjustNotes('');
    setAdjustQty('10');
  };

  const lowStockAlerts = useMemo(() => {
    const alerts = [];
    for (const p of products) {
      const stocks = (p.variants || []).map((v) =>
        typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10
      );
      const total = stocks.length > 0 ? stocks.reduce((a, b) => a + b, 0) : 10;
      if (total <= 5) {
        alerts.push({ id: p.id, name: p.name, total, product: p });
      }
    }
    return alerts;
  }, [products]);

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
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return d >= monthStart;
      }
      if (salesFilter === 'custom') {
        if (salesStartDate && d < new Date(salesStartDate)) return false;
        if (salesEndDate) {
          const end = new Date(salesEndDate);
          end.setHours(23, 59, 59, 999);
          if (d > end) return false;
        }
      }
      return true;
    });
  }, [invoices, salesFilter, salesStartDate, salesEndDate]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFirstMode, setPreviewFirstMode] = useState(false);
  const [formActiveSlide, setFormActiveSlide] = useState(0);

  // Inline Gallery Picker Modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [gallerySearch, setGallerySearch] = useState('');
  const [gallerySelection, setGallerySelection] = useState([]);

  const [bulkPreview, setBulkPreview] = useState([]);
  const [bulkError, setBulkError] = useState('');

  const [catForm, setCatForm] = useState({ id: '', name: '', tamil: '', description: '' });
  const [editingCatId, setEditingCatId] = useState(null);

  const [revForm, setRevForm] = useState({ id: '', author: '', product: '', rating: 5, quote: '' });
  const [editingRevId, setEditingRevId] = useState(null);

  const [faqForm, setFaqForm] = useState({ id: '', q: '', a: '' });
  const [editingFaqId, setEditingFaqId] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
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

  const filteredProducts = useMemo(() => {
    const q = prodSearch.toLowerCase().trim();
    return products.filter((p) => {
      const catOk = prodCatFilter === 'All' || p.category === prodCatFilter;
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.tamilName || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [products, prodSearch, prodCatFilter]);

  const openAddProduct = () => {
    setEditingProduct(createEmptyProduct(categories[0]?.name));
    setIsNewProduct(true);
  };

  const openEditProductPreviewFirst = (product) => {
    const existingGallery =
      Array.isArray(product.gallery) && product.gallery.length > 0
        ? product.gallery.slice(0, 5)
        : [product.image].filter(Boolean);
    setEditingProduct({
      ...product,
      gallery: existingGallery,
      variants: (product.variants || []).map((v) => ({
        ...v,
        stock: typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10,
      })),
    });
    setIsNewProduct(false);
    setPreviewFirstMode(true);
    setPreviewOpen(true);
    setFormActiveSlide(0);
  };

  const openGalleryPickerModal = () => {
    setGallerySelection([]);
    setGallerySearch('');
    setGalleryModalOpen(true);
  };

  const toggleGalleryPick = (url) => {
    const currentCount = (editingProduct?.gallery || []).length;
    const remaining = Math.max(0, 5 - currentCount);
    if ((editingProduct?.gallery || []).includes(url)) {
      showToast('This image is already attached to this product.');
      return;
    }
    setGallerySelection((prev) => {
      if (prev.includes(url)) return prev.filter((u) => u !== url);
      if (prev.length >= remaining) {
        showToast(`You can only add ${remaining} more image(s) (max 5 total).`);
        return prev;
      }
      return [...prev, url];
    });
  };

  const confirmGallerySelection = () => {
    if (!editingProduct || gallerySelection.length === 0) {
      setGalleryModalOpen(false);
      return;
    }
    setEditingProduct((prev) => {
      const existing = Array.isArray(prev.gallery) ? prev.gallery : [];
      const merged = [...existing, ...gallerySelection.filter((u) => !existing.includes(u))].slice(0, 5);
      return {
        ...prev,
        gallery: merged,
        image: prev.image || merged[0] || '',
      };
    });
    showToast(`Added ${gallerySelection.length} image(s) from Gallery.`);
    setGallerySelection([]);
    setGalleryModalOpen(false);
  };

  const openEditProduct = (product) => {
    const existingGallery =
      Array.isArray(product.gallery) && product.gallery.length > 0
        ? product.gallery.slice(0, 5)
        : [product.image || IMAGES.products.ghee.main];
    setEditingProduct({
      ...product,
      gallery: existingGallery,
      variants: (product.variants || []).map((v) => ({
        ...v,
        stock: typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10,
      })),
    });
    setIsNewProduct(false);
  };

  const handleVariantChange = (idx, field, value) => {
    setEditingProduct((prev) => {
      const nextVariants = prev.variants.map((v, i) => {
        if (i !== idx) return v;
        if (field === 'price') {
          if (value === '') {
            return { ...v, price: '', unitNote: '' };
          }
          const num = Math.max(0, Number(value));
          return { ...v, price: num, unitNote: computeUnitNote(v.label, num) };
        }
        if (field === 'stock') {
          if (value === '') {
            return { ...v, stock: '', inStock: false };
          }
          const stockNum = Math.max(0, Math.floor(Number(value)));
          return { ...v, stock: stockNum, inStock: stockNum > 0 };
        }
        if (field === 'label') {
          return { ...v, label: value, unitNote: computeUnitNote(value, v.price) };
        }
        return { ...v, [field]: value };
      });
      return { ...prev, variants: nextVariants };
    });
  };

  const handleAddVariantRow = () => {
    setEditingProduct((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { id: `var-${Date.now()}`, label: '', price: 0, stock: 10, inStock: true, unitNote: '' },
      ],
    }));
  };

  const handleAddSubImages = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const current = Array.isArray(editingProduct.gallery) ? editingProduct.gallery : [editingProduct.image];
    const remaining = Math.max(0, 5 - current.length);
    if (remaining === 0) {
      showToast('Maximum 5 images allowed per product.');
      e.target.value = '';
      return;
    }
    const toRead = files.slice(0, remaining);
    Promise.all(
      toRead.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
          })
      )
    ).then((urls) => {
      setEditingProduct((prev) => {
        const nextGallery = [...(prev.gallery || []), ...urls].slice(0, 5);
        return { ...prev, gallery: nextGallery, image: nextGallery[0] || prev.image };
      });
      if (files.length > remaining) {
        showToast(`Added ${toRead.length} image(s). Max 5 images per product.`);
      }
      e.target.value = '';
    });
  };

  const handleRemoveSubImage = (idx) => {
    setEditingProduct((prev) => {
      const nextGallery = (prev.gallery || []).filter((_, i) => i !== idx);
      return {
        ...prev,
        gallery: nextGallery,
        image: nextGallery[0] || prev.image,
      };
    });
  };

  const handleRemoveVariantRow = (idx) => {
    setEditingProduct((prev) => ({
      ...prev,
      variants: prev.variants.length > 1 ? prev.variants.filter((_, i) => i !== idx) : prev.variants,
    }));
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!editingProduct.name.trim()) return;

    const cleanVariants = editingProduct.variants
      .filter((v) => v.label.trim())
      .map((v, i) => {
        const stockNum = typeof v.stock === 'number' ? Math.max(0, Math.floor(v.stock)) : 10;
        return {
          id: v.id || `var-${Date.now()}-${i}`,
          label: v.label.trim(),
          price: Number(v.price) || 0,
          stock: stockNum,
          inStock: stockNum > 0,
          unitNote: v.unitNote?.trim() || computeUnitNote(v.label.trim(), Number(v.price) || 0),
        };
      });

    if (cleanVariants.length === 0) return;

    const slug = editingProduct.slug || slugify(editingProduct.name);
    const galleryClean = (Array.isArray(editingProduct.gallery) ? editingProduct.gallery : [])
      .filter(Boolean)
      .slice(0, 5);
    const imgUrl = galleryClean[0] || editingProduct.image?.trim() || IMAGES.products.ghee.main;

    const payload = {
      ...editingProduct,
      id: editingProduct.id || `prod-${Date.now()}`,
      slug,
      name: editingProduct.name.trim(),
      tamilName: editingProduct.tamilName?.trim() || '',
      image: imgUrl,
      gallery: galleryClean.length > 0 ? galleryClean : [imgUrl],
      imageAlt: `${editingProduct.name.trim()} — Agamagil ${editingProduct.category}`,
      variants: cleanVariants,
      rating: editingProduct.rating || 5,
      reviewCount: editingProduct.reviewCount || 1,
    };

    if (isNewProduct) {
      addProduct(payload);
      showToast(`Added "${payload.name}" to storefront.`);
    } else {
      updateProduct(payload.id, payload);
      showToast(`Updated "${payload.name}" successfully.`);
    }
    setEditingProduct(null);
  };

  const handleDownloadTemplate = () => {
    const csv = [
      'name,tamilName,category,weight1,price1,weight2,price2,image',
      'Black Sesame Oil,கருப்பு நல்லெண்ணெய்,Oils & Ghee,500 ml,380,1 L,740,/images/products/sesame-oil-1.jpg',
      'Wild Honey,காட்டுத் தேன்,Oils & Ghee,250 g,320,500 g,610,/images/products/kangeyam-ghee-1.jpg',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'agamagil-products-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkFile = (e) => {
    setBulkError('');
    setBulkPreview([]);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = String(ev.target?.result || '').trim();
        if (file.name.endsWith('.json')) {
          const arr = JSON.parse(text);
          if (!Array.isArray(arr)) throw new Error('JSON must be an array of products.');
          setBulkPreview(arr);
          return;
        }
        const lines = text.split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) throw new Error('CSV must include a header row and at least 1 product.');
        const parsed = lines.slice(1).map((line, i) => {
          const cols = line.split(',').map((c) => c.trim());
          const [name, tamilName, category, w1, p1, w2, p2, image] = cols;
          const variants = [];
          if (w1) variants.push({ id: `bv-${Date.now()}-${i}-1`, label: w1, price: Number(p1) || 0, unitNote: `${formatPrice(Number(p1) || 0)} per ${w1}` });
          if (w2) variants.push({ id: `bv-${Date.now()}-${i}-2`, label: w2, price: Number(p2) || 0, unitNote: `${formatPrice(Number(p2) || 0)} per ${w2}` });
          const img = image || '/images/products/groundnut-oil-1.jpg';
          return {
            id: `bulk-${Date.now()}-${i}`,
            slug: `${slugify(name)}-${Date.now()}-${i}`,
            name: name || `Product ${i + 1}`,
            tamilName: tamilName || '',
            category: category || 'Oils & Ghee',
            image: img,
            gallery: [img, img, img, img, img],
            imageAlt: `${name} — Agamagil`,
            variants: variants.length ? variants : [{ id: `bv-${i}`, label: '250 g', price: 200, unitNote: '₹200.00 per 250 g' }],
            rating: 5,
            reviewCount: 1,
          };
        });
        setBulkPreview(parsed);
      } catch (err) {
        setBulkError(err.message || 'Could not parse file. Please use the CSV template.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmBulk = () => {
    if (bulkPreview.length === 0) return;
    addProductsBulk(bulkPreview);
    showToast(`Imported ${bulkPreview.length} products into live store.`);
    setBulkPreview([]);
  };

  const handleBulkImagesUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file, idx) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              resolve({
                id: `media-${Date.now()}-${idx}`,
                name: file.name.replace(/\.[^.]+$/, ''),
                url: String(reader.result || ''),
              });
            };
            reader.readAsDataURL(file);
          })
      )
    ).then((uploaded) => {
      addMediaImages(uploaded);
      showToast(`Uploaded ${uploaded.length} product image(s) to Media Library.`);
      e.target.value = '';
    });
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    if (editingCatId) {
      updateCategory(editingCatId, {
        name: catForm.name.trim(),
        tamil: catForm.tamil.trim(),
        description: catForm.description.trim(),
      });
      showToast('Category updated.');
    } else {
      addCategory({
        id: slugify(catForm.name) || `cat-${Date.now()}`,
        name: catForm.name.trim(),
        tamil: catForm.tamil.trim(),
        description: catForm.description.trim(),
      });
      showToast('Category added.');
    }
    setCatForm({ id: '', name: '', tamil: '', description: '' });
    setEditingCatId(null);
  };

  const handleSaveReview = (e) => {
    e.preventDefault();
    if (!revForm.author.trim() || !revForm.quote.trim()) return;
    if (editingRevId) {
      updateReview(editingRevId, {
        author: revForm.author.trim(),
        product: revForm.product.trim(),
        rating: Number(revForm.rating) || 5,
        quote: revForm.quote.trim(),
      });
      showToast('Review updated.');
    } else {
      addReview({
        id: `rev-${Date.now()}`,
        author: revForm.author.trim(),
        product: revForm.product.trim() || 'Agamagil',
        rating: Number(revForm.rating) || 5,
        quote: revForm.quote.trim(),
      });
      showToast('Review added.');
    }
    setRevForm({ id: '', author: '', product: '', rating: 5, quote: '' });
    setEditingRevId(null);
  };

  const handleSaveFaq = (e) => {
    e.preventDefault();
    if (!faqForm.q.trim() || !faqForm.a.trim()) return;
    if (editingFaqId) {
      updateFaq(editingFaqId, { q: faqForm.q.trim(), a: faqForm.a.trim() });
      showToast('FAQ updated.');
    } else {
      addFaq({ id: `faq-${Date.now()}`, q: faqForm.q.trim(), a: faqForm.a.trim() });
      showToast('FAQ added.');
    }
    setFaqForm({ id: '', q: '', a: '' });
    setEditingFaqId(null);
  };

  if (!isAuthed) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-media" aria-hidden="true">
          <img
            src={IMAGES.about.craft}
            alt=""
            className="admin-login-media__img"
          />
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
                  type={showAdminPass ? 'text' : 'password'}
                  className="form-input admin-pass-input"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
                <button
                  type="button"
                  className="admin-pass-toggle"
                  onClick={() => setShowAdminPass((prev) => !prev)}
                  aria-label={showAdminPass ? 'Hide password' : 'Show password'}
                >
                  {showAdminPass ? <EyeOff size={17} strokeWidth={1.7} /> : <Eye size={17} strokeWidth={1.7} />}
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

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'stock', label: `Stock (${lowStockAlerts.length})`, icon: Package },
    { id: 'orders', label: `Orders (${invoices.length})`, icon: FileText },
    { id: 'bulk', label: `Gallery (${mediaLibrary.length})`, icon: Upload },
    { id: 'invoices', label: `Invoices (${invoices.length})`, icon: FileText },
    { id: 'coupons', label: `Coupons (${coupons.length})`, icon: FileText },
    { id: 'faqs', label: `FAQs (${faqs.length})`, icon: HelpCircle },
    { id: 'trash', label: `Trash (${trashedProducts.length})`, icon: Trash2 },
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
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-nav__item ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => {
                setActiveTab(id);
                setSidebarOpen(false);
              }}
            >
              <Icon size={17} strokeWidth={1.75} />
              <span>{label}</span>
            </button>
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
              if (window.confirm('Reset all products, categories, reviews, and FAQs to defaults?')) {
                resetStore();
                showToast('Store data reset to defaults.');
              }
            }}
          >
            <RotateCcw size={16} strokeWidth={1.75} />
            <span>Reset Defaults</span>
          </button>
          <button type="button" className="admin-nav__item admin-nav__item--logout" onClick={handleLogout}>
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
            <h1 className="admin-topbar__title">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="admin-topbar__right" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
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
                            setActiveTab('products');
                            openEditProduct(a.product);
                            setNotifOpen(false);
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

        <div className="admin-content">
          {activeTab === 'dashboard' && (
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
                        {formatPrice(filteredInvoices.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0))}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveTab('invoices')}
                  >
                    <span>View Invoices ({filteredInvoices.length})</span>
                  </button>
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
                        value={salesStartDate}
                        onChange={(e) => setSalesStartDate(e.target.value)}
                        aria-label="Start date"
                      />
                      <span className="admin-muted">to</span>
                      <input
                        type="date"
                        className="form-input"
                        value={salesEndDate}
                        onChange={(e) => setSalesEndDate(e.target.value)}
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
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setActiveTab('products');
                      openAddProduct();
                    }}
                  >
                    <Plus size={15} />
                    <span>Add New Product</span>
                  </button>
                  <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    <span>Bulk Upload CSV</span>
                    <input
                      type="file"
                      accept=".csv,.json"
                      hidden
                      onChange={(e) => {
                        handleBulkFile(e);
                        setActiveTab('bulk');
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveTab('categories')}
                  >
                    <FolderTree size={15} />
                    <span>Manage Categories</span>
                  </button>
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
                          <strong>{cat.name}</strong>
                          {cat.tamil && <span className="admin-muted"> · {cat.tamil}</span>}
                        </div>
                        <span className="admin-count-badge tabular-nums">{count} products</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="admin-section">
              <div className="admin-toolbar">
                <div className="admin-search-wrap">
                  <Search size={16} />
                  <input
                    type="text"
                    className="form-input admin-search-input"
                    placeholder="Search products by English or Tamil name..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                  />
                </div>
                <select
                  className="form-input admin-select"
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                <button type="button" className="btn btn-primary" onClick={openAddProduct}>
                  <Plus size={15} />
                  <span>Add Product</span>
                </button>
              </div>

              {editingProduct && !previewFirstMode && (
                <div
                  className="admin-edit-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label={isNewProduct ? 'Add New Product' : `Edit ${editingProduct.name}`}
                  onClick={() => setEditingProduct(null)}
                >
                  <form
                    className="admin-card admin-editor admin-edit-modal"
                    onSubmit={handleSaveProduct}
                    onClick={(e) => e.stopPropagation()}
                  >
                  <div className="admin-card__head">
                    <h2>{isNewProduct ? 'Add New Product' : `Edit: ${editingProduct.name}`}</h2>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      onClick={() => setEditingProduct(null)}
                      aria-label="Close editor"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="admin-form-grid">
                    <div className="form-field">
                      <label className="form-label">Product Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Tamil Name</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingProduct.tamilName || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, tamilName: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Category *</label>
                      <select
                        className="form-input"
                        value={editingProduct.category}
                        onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label">Select Product Image</label>
                      <button
                        type="button"
                        className="admin-selected-img-preview admin-selected-img-btn"
                        onClick={openGalleryPickerModal}
                      >
                        {(editingProduct.image || editingProduct.gallery?.[0]) ? (
                          <img
                            src={editingProduct.image || editingProduct.gallery[0]}
                            alt="Selected preview"
                            className="admin-prod-thumb"
                          />
                        ) : (
                          <span className="admin-prod-thumb" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-surface)' }}>
                            <Upload size={16} />
                          </span>
                        )}
                        <span className="admin-muted">
                          Click to open Gallery &amp; pick product images →
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Sub Images Gallery (Max 5 Images per Product) */}
                  <div className="admin-variants-box">
                    <div className="admin-variants-box__head">
                      <div>
                        <h3>
                          Product Gallery ({(editingProduct.gallery || []).length} / 5 images)
                        </h3>
                        <p className="admin-muted">
                          Add up to 5 images per product. Image 1 is the main cover photo.
                        </p>
                      </div>
                      {(editingProduct.gallery || []).length < 5 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={openGalleryPickerModal}
                          >
                            <FolderTree size={14} />
                            <span>Pick from Gallery</span>
                          </button>
                          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                            <Upload size={14} />
                            <span>Upload Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleAddSubImages}
                              hidden
                            />
                          </label>
                        </div>
                      ) : (
                        <span className="admin-count-badge">Max 5 Reached</span>
                      )}
                    </div>
                    {(editingProduct.gallery || []).length > 0 && (
                      <div className="admin-main-swipe-wrap">
                        <div
                          className="admin-main-swipe-preview"
                          onPointerDown={(ev) => {
                            mainSwipeStartXRef.current = ev.clientX;
                          }}
                          onPointerUp={(ev) => {
                            if (mainSwipeStartXRef.current === null) return;
                            const dx = ev.clientX - mainSwipeStartXRef.current;
                            mainSwipeStartXRef.current = null;
                            if (Math.abs(dx) >= 35) {
                              swipeMainImage(dx < 0 ? 1 : -1);
                            }
                          }}
                          onTouchStart={(ev) => {
                            mainSwipeStartXRef.current = ev.touches?.[0]?.clientX ?? null;
                          }}
                          onTouchEnd={(ev) => {
                            if (mainSwipeStartXRef.current === null) return;
                            const endX = ev.changedTouches?.[0]?.clientX ?? mainSwipeStartXRef.current;
                            const dx = endX - mainSwipeStartXRef.current;
                            mainSwipeStartXRef.current = null;
                            if (Math.abs(dx) >= 35) {
                              swipeMainImage(dx < 0 ? 1 : -1);
                            }
                          }}
                          title="Swipe left or right to change Main Image"
                        >
                          <img
                            src={editingProduct.gallery[0]}
                            alt="Main product preview"
                            draggable={false}
                          />
                          <span className="admin-main-swipe-badge">
                            Main (1/{(editingProduct.gallery || []).length})
                          </span>
                          {(editingProduct.gallery || []).length > 1 && (
                            <span className="admin-main-swipe-hint">
                              Swipe left / right to change main image
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    <div className="admin-media-grid">
                      {(editingProduct.gallery || []).map((imgUrl, idx) => (
                        <div
                          key={`${idx}-${imgUrl.slice(0, 18)}`}
                          draggable
                          onDragStart={(ev) => {
                            setDragImgIdx(idx);
                            if (ev.dataTransfer) {
                              ev.dataTransfer.effectAllowed = 'move';
                              ev.dataTransfer.setData('text/plain', String(idx));
                            }
                          }}
                          onDragOver={(ev) => {
                            ev.preventDefault();
                            if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
                            if (dragOverImgIdx !== idx) setDragOverImgIdx(idx);
                          }}
                          onDragLeave={() => {
                            if (dragOverImgIdx === idx) setDragOverImgIdx(null);
                          }}
                          onDrop={(ev) => {
                            ev.preventDefault();
                            const from = dragImgIdx !== null ? dragImgIdx : Number(ev.dataTransfer?.getData('text/plain'));
                            setDragImgIdx(null);
                            setDragOverImgIdx(null);
                            if (!Number.isNaN(from) && from !== idx) {
                              reorderGallery(from, idx);
                              showToast(idx === 0 ? 'Updated Main cover photo.' : 'Updated image order.');
                            }
                          }}
                          onDragEnd={() => {
                            setDragImgIdx(null);
                            setDragOverImgIdx(null);
                          }}
                          className={`admin-media-tile admin-media-tile--manage admin-media-tile--draggable ${idx === 0 ? 'is-selected' : ''} ${dragImgIdx === idx ? 'is-dragging' : ''} ${dragOverImgIdx === idx && dragImgIdx !== idx ? 'is-drag-over' : ''}`}
                          onClick={() => {
                            if (idx === 0) return;
                            const next = [imgUrl, ...(editingProduct.gallery || []).filter((_, i) => i !== idx)];
                            setEditingProduct({ ...editingProduct, gallery: next, image: next[0] });
                            showToast('Moved image to Main cover photo.');
                          }}
                          title={idx === 0 ? 'Main cover photo — drag to reorder' : 'Drag to reorder or click to set as Main'}
                        >
                          <img src={imgUrl} alt={`Product view ${idx + 1}`} draggable={false} />
                          <span>{idx === 0 ? 'Main (1/5)' : `Sub (${idx + 1}/5)`}</span>
                          <label
                            className="adm-mini-btn"
                            style={{ cursor: 'pointer', marginTop: '2px' }}
                            onClick={(ev) => ev.stopPropagation()}
                          >
                            <span>Replace</span>
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(ev) => {
                                const file = ev.target.files?.[0];
                                ev.target.value = '';
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const nextUrl = String(reader.result || '');
                                  setEditingProduct((prev) => {
                                    const nextGal = (prev.gallery || []).map((u, i) =>
                                      i === idx ? nextUrl : u
                                    );
                                    return {
                                      ...prev,
                                      gallery: nextGal,
                                      image: nextGal[0] || prev.image,
                                    };
                                  });
                                  showToast(`Replaced image ${idx + 1}.`);
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                          {(editingProduct.gallery || []).length > 1 && (
                            <button
                              type="button"
                              className="admin-media-del"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                handleRemoveSubImage(idx);
                              }}
                              aria-label={`Remove image ${idx + 1}`}
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="admin-variants-box">
                    <div className="admin-variants-box__head">
                      <div>
                        <h3>Manual Weights, Prices &amp; Stock</h3>
                        <p className="admin-muted">
                          Stock 0 = Sold Out · Stock 1–5 = &ldquo;Only X left&rdquo; warning &amp; cart cap.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleAddVariantRow}
                      >
                        <Plus size={14} />
                        <span>Add Weight Row</span>
                      </button>
                    </div>

                    <div className="admin-variant-list">
                      <div className="admin-variant-headers" aria-hidden="true">
                        <span>Qty / Value</span>
                        <span>Unit</span>
                        <span>Price (₹)</span>
                        <span>Stock</span>
                        <span>Per-Unit Note</span>
                        <span />
                      </div>
                      {editingProduct.variants.map((variant, idx) => {
                        const { amount, unit } = parseWeightLabel(variant.label);
                        return (
                          <div key={variant.id || idx} className="admin-variant-row admin-variant-row--units">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="form-input tabular-nums"
                              placeholder="e.g. 100"
                              aria-label="Quantity or weight value"
                              value={amount}
                              onChange={(e) =>
                                handleVariantChange(idx, 'label', `${e.target.value} ${unit}`.trim())
                              }
                              required
                            />
                            <select
                              className="form-input"
                              aria-label="Measurement unit"
                              value={
                                getUnitsForCategory(editingProduct.category).includes(unit)
                                  ? unit
                                  : getUnitsForCategory(editingProduct.category)[0]
                              }
                              onChange={(e) =>
                                handleVariantChange(idx, 'label', `${amount || 1} ${e.target.value}`.trim())
                              }
                            >
                              {getUnitsForCategory(editingProduct.category).map((u) => (
                                <option key={u} value={u}>
                                  {u}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              className="form-input tabular-nums"
                              placeholder="Amount (₹)"
                              aria-label="Price in rupees"
                              value={variant.price === 0 ? '' : variant.price}
                              onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                              required
                            />
                            <input
                              type="number"
                              min="0"
                              step="1"
                              className="form-input tabular-nums"
                              placeholder="0"
                              aria-label="Stock quantity"
                              title="Available stock (0 = Sold Out)"
                              value={variant.stock === '' ? '' : typeof variant.stock === 'number' ? variant.stock : 10}
                              onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                              required
                            />
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Auto-filled"
                              aria-label="Per-unit note"
                              value={variant.unitNote || ''}
                              onChange={(e) => handleVariantChange(idx, 'unitNote', e.target.value)}
                            />
                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn--danger"
                              onClick={() => handleRemoveVariantRow(idx)}
                              aria-label="Remove weight row"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Additional Information (Future Ready) */}
                  <div className="admin-variants-box">
                    <div className="admin-variants-box__head">
                      <div>
                        <h3>Optional Additional Information (Future Ready)</h3>
                        <p className="admin-muted">
                          All fields below are optional. Empty fields will NOT be shown on the storefront.
                        </p>
                      </div>
                    </div>
                    <div className="admin-form-grid">
                      <div className="form-field">
                        <label className="form-label">Ingredients (optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.ingredients || ''}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, ingredients: e.target.value })
                          }
                          placeholder="Leave empty if not needed"
                        />
                      </div>
                      <div className="form-field">
                        <label className="form-label">Shelf Life (optional)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editingProduct.shelfLife || ''}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, shelfLife: e.target.value })
                          }
                          placeholder="e.g. 9 months from packaging"
                        />
                      </div>
                    </div>
                    <div className="form-field" style={{ marginTop: '0.85rem' }}>
                      <label className="form-label">Storage Instructions (optional)</label>
                      <textarea
                        className="form-textarea"
                        style={{ minHeight: '72px' }}
                        value={editingProduct.storage || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, storage: e.target.value })
                        }
                        placeholder="Leave empty if not needed"
                      />
                    </div>
                  </div>

                  <div className="admin-editor__foot">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Eye size={15} />
                      <span>Preview Product</span>
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => setEditingProduct(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {isNewProduct ? 'Add Product to Store' : 'Save Changes'}
                    </button>
                  </div>
                </form>
                </div>
              )}

                  {previewOpen && editingProduct && (
                <div
                  className="admin-preview-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Full product preview"
                  onClick={() => {
                    setPreviewOpen(false);
                    if (previewFirstMode) {
                      setEditingProduct(null);
                      setPreviewFirstMode(false);
                    }
                  }}
                >
                  <div className="admin-preview-modal admin-preview-modal--full" onClick={(e) => e.stopPropagation()}>
                    <div className="admin-card__head">
                      <div>
                        <h2>Product Preview</h2>
                        <p className="admin-muted">How this product appears on the main Agamagil website</p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                        {previewFirstMode && (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                              setPreviewOpen(false);
                              setPreviewFirstMode(false);
                            }}
                          >
                            <Pencil size={14} />
                            <span>Edit Product</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => {
                            setPreviewOpen(false);
                            if (previewFirstMode) {
                              setEditingProduct(null);
                              setPreviewFirstMode(false);
                            }
                          }}
                          aria-label="Close preview"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="admin-preview-grid admin-preview-grid--full">
                      <div>
                        <AdminImageSlider
                          images={(editingProduct.gallery && editingProduct.gallery.length > 0)
                            ? editingProduct.gallery.slice(0, 5)
                            : [editingProduct.image].filter(Boolean)}
                          alt={editingProduct.name || 'Preview'}
                        />
                      </div>
                      <div className="admin-preview-info">
                        <span className="eyebrow">{editingProduct.category}</span>
                        <h3>{editingProduct.name || 'Untitled Product'}</h3>
                        {editingProduct.tamilName && (
                          <p className="admin-muted" style={{ fontSize: '0.92rem' }}>{editingProduct.tamilName}</p>
                        )}
                        {editingProduct.description && (
                          <p className="admin-muted" style={{ marginTop: '0.6rem', lineHeight: 1.55 }}>
                            {editingProduct.description}
                          </p>
                        )}

                        <div className="admin-preview-variants">
                          {editingProduct.variants.map((v, i) => {
                            const st = typeof v.stock === 'number' ? v.stock : 10;
                            return (
                              <div key={i} className={`admin-preview-variant ${st <= 0 ? 'is-soldout' : ''}`}>
                                <div>
                                  <strong>{v.label || 'Weight'}</strong>
                                  {v.unitNote && <div className="admin-muted">{v.unitNote}</div>}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <strong className="tabular-nums">{formatPrice(Number(v.price) || 0)}</strong>
                                  <div className={st <= 0 ? 'admin-stock-out' : st <= 5 ? 'admin-stock-low' : 'admin-muted'}>
                                    {st <= 0 ? 'Sold Out' : st <= 5 ? `Only ${st} left` : `${st} in stock`}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {galleryModalOpen && (
                <div
                  className="admin-preview-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Pick images from Gallery"
                  onClick={() => setGalleryModalOpen(false)}
                >
                  <div className="admin-preview-modal admin-preview-modal--full" onClick={(e) => e.stopPropagation()}>
                    <div className="admin-card__head">
                      <div>
                        <h2>Pick Images from Gallery</h2>
                        <p className="admin-muted">
                          Select up to {Math.max(0, 5 - (editingProduct?.gallery || []).length)} more image(s) ·{' '}
                          <strong>{gallerySelection.length}</strong> selected
                        </p>
                      </div>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => setGalleryModalOpen(false)}
                        aria-label="Close gallery picker"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="admin-search-wrap" style={{ marginBottom: '1rem' }}>
                      <Search size={16} />
                      <input
                        type="text"
                        className="form-input admin-search-input"
                        placeholder="Search gallery images..."
                        value={gallerySearch}
                        onChange={(e) => setGallerySearch(e.target.value)}
                      />
                    </div>

                    <div className="admin-media-grid" style={{ maxHeight: '340px', overflowY: 'auto' }}>
                      {mediaLibrary
                        .filter((img) =>
                          !gallerySearch.trim() ||
                          img.name.toLowerCase().includes(gallerySearch.trim().toLowerCase())
                        )
                        .map((img) => {
                          const alreadyAttached = (editingProduct?.gallery || []).includes(img.url);
                          const isPicked = gallerySelection.includes(img.url);
                          return (
                            <button
                              key={img.id}
                              type="button"
                              className={`admin-media-tile ${isPicked ? 'is-selected' : ''}`}
                              style={{ opacity: alreadyAttached ? 0.45 : 1 }}
                              onClick={() => toggleGalleryPick(img.url)}
                              disabled={alreadyAttached}
                              title={alreadyAttached ? 'Already attached' : img.name}
                            >
                              <img src={img.url} alt={img.name} />
                              <span>{alreadyAttached ? 'Added' : isPicked ? '✓ Selected' : img.name}</span>
                            </button>
                          );
                        })}
                    </div>

                    <div className="admin-editor__foot" style={{ marginTop: '1.25rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setGalleryModalOpen(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={confirmGallerySelection}
                        disabled={gallerySelection.length === 0}
                      >
                        Add Selected Images ({gallerySelection.length})
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="admin-card admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Weights &amp; Prices</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => {
                      const totalStock = (p.variants || []).reduce(
                        (sum, v) => sum + (typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10),
                        0
                      );
                      return (
                      <tr key={p.id}>
                        <td>
                          <div className="admin-prod-cell">
                            <img src={p.image} alt={p.name} className="admin-prod-thumb" />
                            <div>
                              <strong>{p.name}</strong>
                              {p.tamilName && <div className="admin-muted">{p.tamilName}</div>}
                            </div>
                          </div>
                        </td>
                        <td>{p.category}</td>
                        <td>
                          <div className="admin-weight-pills">
                            {(p.variants || []).map((v) => (
                              <span key={v.id || v.label} className="admin-weight-pill tabular-nums">
                                {v.label}: {formatPrice(v.price)}
                              </span>
                            ))}
                          </div>
                        </td>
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
                            {totalStock <= 0 ? 'Sold out' : totalStock <= 5 ? `Only ${totalStock} left` : `${totalStock} in stock`}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => openEditProduct(p)}
                              title="Edit product"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn--danger"
                              onClick={() => {
                                if (window.confirm(`Move "${p.name}" to Trash? You can recover it later.`)) {
                                  deleteProduct(p.id);
                                  showToast(`Moved "${p.name}" to Trash.`);
                                }
                              }}
                              title="Delete product"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bulk' && (
            <div className="admin-section">
              {/* Bulk Product Images Upload */}
              <div className="admin-card">
                <div className="admin-card__head">
                  <h2>Bulk Product Image Upload ({mediaLibrary.length} images)</h2>
                </div>
                <p className="admin-muted" style={{ marginBottom: '1rem' }}>
                  Select multiple product photos at once. All uploaded images become immediately selectable in Add / Edit Product — no URL typing needed.
                </p>
                <label className="admin-dropzone">
                  <Upload size={24} />
                  <span>Click to select multiple product images (JPG, PNG, WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleBulkImagesUpload}
                    hidden
                  />
                </label>

                <div className="admin-media-grid" style={{ marginTop: '1.25rem' }}>
                  {mediaLibrary.map((img) => (
                    <div
                      key={img.id}
                      className={`admin-media-tile admin-media-tile--manage ${
                        editingProduct?.gallery?.includes(img.url) || editingProduct?.image === img.url
                          ? 'is-selected'
                          : ''
                      }`}
                      onClick={() => {
                        if (!editingProduct) return;
                        const current = Array.isArray(editingProduct.gallery)
                          ? editingProduct.gallery
                          : [editingProduct.image];
                        if (current.includes(img.url)) {
                          setActiveTab('products');
                          showToast(`"${img.name}" is already in this product gallery.`);
                          return;
                        }
                        if (current.length >= 5) {
                          showToast('Maximum 5 images allowed per product.');
                          return;
                        }
                        const nextGallery = [...current, img.url].slice(0, 5);
                        setEditingProduct({
                          ...editingProduct,
                          gallery: nextGallery,
                          image: nextGallery[0],
                        });
                        setActiveTab('products');
                        showToast(`Added "${img.name}" (${nextGallery.length}/5) to product gallery.`);
                      }}
                      title={
                        editingProduct
                          ? `Click to add "${img.name}" to product gallery (${(editingProduct.gallery || []).length}/5)`
                          : img.name
                      }
                    >
                      <img src={img.url} alt={img.name} />
                      <span>{img.name}</span>
                      <button
                        type="button"
                        className="admin-media-del"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          deleteMediaImage(img.id);
                          showToast(`Removed "${img.name}" from Media Library.`);
                        }}
                        aria-label={`Remove ${img.name}`}
                        title="Remove image"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card__head">
                  <h2>Bulk Product Upload (CSV / JSON)</h2>
                  <button type="button" className="btn btn-secondary" onClick={handleDownloadTemplate}>
                    <Download size={15} />
                    <span>Download CSV Template</span>
                  </button>
                </div>
                <p className="admin-muted" style={{ marginBottom: '1rem' }}>
                  Upload a CSV file with columns: <code>name, tamilName, category, weight1, price1, weight2, price2, image</code> (or a JSON array).
                </p>
                <label className="admin-dropzone">
                  <Upload size={24} />
                  <span>Click to select a .csv or .json file</span>
                  <input type="file" accept=".csv,.json" onChange={handleBulkFile} hidden />
                </label>

                {bulkError && <p className="form-error" style={{ marginTop: '0.75rem' }}>{bulkError}</p>}

                {bulkPreview.length > 0 && (
                  <div className="admin-bulk-preview">
                    <div className="admin-card__head" style={{ marginTop: '1.25rem' }}>
                      <h3>Preview ({bulkPreview.length} products ready)</h3>
                      <button type="button" className="btn btn-primary" onClick={handleConfirmBulk}>
                        Import {bulkPreview.length} Products
                      </button>
                    </div>
                    <ul className="admin-bulk-list">
                      {bulkPreview.map((item) => (
                        <li key={item.id}>
                          <strong>{item.name}</strong> ({item.category}) —{' '}
                          {(item.variants || []).map((v) => `${v.label}: ${formatPrice(v.price)}`).join(' · ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'trash' && (
            <div className="admin-section">
              <div className="admin-card">
                <div className="admin-card__head">
                  <h2>Deleted Products Trash ({trashedProducts.length})</h2>
                  {trashedProducts.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        if (window.confirm('Permanently delete all items in Trash?')) {
                          emptyTrash();
                          showToast('Trash emptied.');
                        }
                      }}
                    >
                      <Trash2 size={15} />
                      <span>Empty Trash</span>
                    </button>
                  )}
                </div>

                {trashedProducts.length === 0 ? (
                  <p className="admin-muted">
                    Trash is empty. Deleted products appear here so you can recover them anytime.
                  </p>
                ) : (
                  <div className="admin-cat-summary">
                    {trashedProducts.map((p) => (
                      <div key={p.id} className="admin-cat-summary__row">
                        <div className="admin-prod-cell">
                          <img src={p.image} alt={p.name} className="admin-prod-thumb" />
                          <div>
                            <strong>{p.name}</strong>
                            <div className="admin-muted">
                              {p.category} · Deleted{' '}
                              {p.deletedAt ? new Date(p.deletedAt).toLocaleString() : ''}
                            </div>
                          </div>
                        </div>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => {
                              restoreProduct(p.id);
                              showToast(`Restored "${p.name}" to live storefront.`);
                            }}
                          >
                            <RotateCcw size={14} />
                            <span>Recover</span>
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn admin-icon-btn--danger"
                            onClick={() => {
                              if (window.confirm(`Permanently delete "${p.name}"?`)) {
                                permanentlyDeleteProduct(p.id);
                                showToast(`Permanently deleted "${p.name}".`);
                              }
                            }}
                            title="Delete permanently"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="admin-section">
              {selectedInvoice && (
                <div
                  className="admin-preview-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Tax Invoice Preview"
                  onClick={() => setSelectedInvoice(null)}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: 'min(780px, calc(100vw - 2rem))',
                      maxHeight: '92vh',
                      background: '#ffffff',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
                    }}
                  >
                    {/* Dark Top Bar */}
                    <div
                      className="admin-invoice-toolbar"
                      style={{
                        background: '#1f2937',
                        color: '#ffffff',
                        padding: '0.7rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '0.9rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                        TAX INVOICE (Sales) - Preview
                      </span>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          style={{ background: '#007558', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.4rem 0.85rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <Printer size={14} />
                          <span>Print Invoice</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          style={{ background: '#374151', color: '#fff', border: '1px solid #4b5563', borderRadius: '6px', padding: '0.4rem 0.85rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <Download size={14} />
                          <span>Download PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedInvoice(null)}
                          style={{ background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.4rem 0.85rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <X size={14} />
                          <span>Close</span>
                        </button>
                      </div>
                    </div>

                    {/* Printable A4 Invoice Body */}
                    <div className="admin-invoice-print-body" style={{ overflowY: 'auto', padding: '1.75rem 2rem', color: '#111827', fontFamily: 'Arial, sans-serif' }}>
                      <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                        <img
                          src={IMAGES.brand.logoTransparent}
                          alt="Agamagil"
                          style={{ height: '48px', margin: '0 auto 0.25rem', objectFit: 'contain' }}
                        />
                      </div>

                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.85rem', color: '#111827' }}>
                        TAX INVOICE (SALES)
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', fontSize: '0.82rem', lineHeight: 1.55, marginBottom: '1.1rem' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>Branch</div>
                          <div style={{ fontWeight: 700, color: '#123b2a' }}>{siteConfig.brand.name}</div>
                          <div>GSTIN: {selectedInvoice.sellerGstin || '-'}</div>
                          <div>Address: Kangeyam, Tamil Nadu, India</div>
                          <div>State: Tamil Nadu (Code: 33)</div>
                          <div>Country: India</div>
                          <div>Phone: {siteConfig.contact.phone}</div>
                          <div>Website: www.agamagil.com</div>
                        </div>
                        <div>
                          <div style={{ fontWeight: 700 }}>Customer :</div>
                          <div style={{ fontWeight: 700 }}>Billed To</div>
                          <div>GSTIN: {selectedInvoice.billingGstin || '-'}</div>
                          <div>Name: {selectedInvoice.customerName || 'Customer'}</div>
                          <div>Email: {selectedInvoice.email || '-'}</div>
                          <div>Phone: {selectedInvoice.phone || selectedInvoice.customerPhone || '-'}</div>
                          <div>Address: {selectedInvoice.address || selectedInvoice.customerAddress || '-'}</div>
                          <div><strong>Invoice Number:</strong> {selectedInvoice.displayInvoiceNo || 'inv001'}</div>
                        </div>
                      </div>

                      <p style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                        Date : {selectedInvoice.createdAt ? new Date(selectedInvoice.createdAt).toLocaleString('en-GB') : '-'}
                      </p>

                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', marginBottom: '1rem' }}>
                        <thead>
                          <tr style={{ background: '#f9fafb', borderTop: '1px solid #111827', borderBottom: '1px solid #111827' }}>
                            <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #d1d5db' }}>S.NO</th>
                            <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #d1d5db' }}>Item Name</th>
                            <th style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db' }}>CGST (2.5%)</th>
                            <th style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db' }}>SGST (2.5%)</th>
                            <th style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db' }}>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(selectedInvoice.items || []).map((it, idx) => {
                            const qty = Number(it.quantity || 1);
                            const unit = Number(it.unitPrice ?? it.price ?? 0);
                            const amt = unit * qty;
                            const halfTax = (amt - amt / 1.05) / 2;
                            return (
                              <tr key={idx}>
                                <td style={{ padding: '8px', border: '1px solid #d1d5db' }}>{idx + 1}</td>
                                <td style={{ padding: '8px', border: '1px solid #d1d5db' }}>
                                  <strong>{it.name}</strong>{it.variantLabel ? ` (${it.variantLabel})` : ''} × {qty}
                                </td>
                                <td style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db' }}>
                                  {formatPrice(halfTax)}
                                </td>
                                <td style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db' }}>
                                  {formatPrice(halfTax)}
                                </td>
                                <td style={{ padding: '8px', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 700 }}>
                                  {formatPrice(amt)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #111827', borderBottom: '1px solid #d1d5db', padding: '0.65rem 0', fontWeight: 700, fontSize: '0.92rem', marginBottom: '1.1rem' }}>
                        <span>PAYMENT: {selectedInvoice.paymentMethod || 'ONLINE'} {selectedInvoice.paymentId ? `(${selectedInvoice.paymentId})` : ''}</span>
                        <span>PAYABLE NET AMOUNT : {formatPrice(Number(selectedInvoice.total || 0))}</span>
                      </div>

                      <div style={{ fontSize: '0.76rem', color: '#4b5563', lineHeight: 1.55 }}>
                        <div style={{ fontWeight: 700, color: '#111827', marginBottom: '0.25rem' }}>Terms &amp; Conditions</div>
                        <div>1. Goods once sold are eligible for return/replacement only as per our Refund &amp; Return Policy.</div>
                        <div>2. Please inspect the package upon delivery and contact shop@agamagil.com within 7 days for any issues.</div>
                        <div>3. All disputes are subject to Kangeyam / Tamil Nadu jurisdiction.</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="admin-card">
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
                        value={salesStartDate}
                        onChange={(e) => setSalesStartDate(e.target.value)}
                        aria-label="Start date"
                      />
                      <span className="admin-muted">to</span>
                      <input
                        type="date"
                        className="form-input"
                        value={salesEndDate}
                        onChange={(e) => setSalesEndDate(e.target.value)}
                        aria-label="End date"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-card admin-table-wrap">
                {filteredInvoices.length === 0 ? (
                  <div style={{ padding: '1.5rem' }}>
                    <p className="admin-muted">
                      No invoices match the selected date filter.
                    </p>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>INVOICE NUMBER</th>
                        <th>ORDER ID</th>
                        <th>CUSTOMER</th>
                        <th>DATE &amp; TIME</th>
                        <th>TOTAL AMOUNT</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInvoices.map((inv, invIdx) => {
                        const invCode = `inv${String(invIdx + 1).padStart(3, '0')}`;
                        return (
                        <tr key={inv.id}>
                          <td className="tabular-nums">
                            <strong style={{ color: '#007558' }}>{invCode}</strong>
                          </td>
                          <td><strong>{inv.id}</strong></td>
                          <td>{inv.customerName || 'Customer'}</td>
                          <td className="admin-muted">
                            {inv.createdAt ? new Date(inv.createdAt).toLocaleString('en-GB') : '-'}
                          </td>
                          <td className="tabular-nums"><strong>{formatPrice(inv.total || 0)}</strong></td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="btn btn-secondary"
                                style={{ padding: '0.32rem 0.65rem', fontSize: '0.78rem' }}
                                onClick={() => setSelectedInvoice({ ...inv, displayInvoiceNo: invCode })}
                              >
                                <Eye size={14} />
                                <span>Preview</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ padding: '0.32rem 0.65rem', fontSize: '0.78rem' }}
                                onClick={() => {
                                  setSelectedInvoice({ ...inv, displayInvoiceNo: invCode });
                                  window.setTimeout(() => window.print(), 120);
                                }}
                              >
                                <Download size={14} />
                                <span>PDF</span>
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                onClick={() => {
                                  if (window.confirm(`Delete invoice ${invCode}?`)) {
                                    deleteInvoice(inv.id);
                                    if (selectedInvoice?.id === inv.id) setSelectedInvoice(null);
                                    showToast('Invoice deleted.');
                                  }
                                }}
                                title="Delete invoice"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="admin-section">
              <form className="admin-card" onSubmit={handleSaveCategory}>
                <div className="admin-card__head">
                  <h2>{editingCatId ? 'Edit Category' : 'Add New Category'}</h2>
                </div>
                <div className="admin-form-grid">
                  <div className="form-field">
                    <label className="form-label">Category Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      placeholder="e.g. Traditional Millets"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Tamil Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={catForm.tamil}
                      onChange={(e) => setCatForm({ ...catForm, tamil: e.target.value })}
                      placeholder="e.g. சிறுதானியங்கள்"
                    />
                  </div>
                </div>
                <div className="admin-editor__foot">
                  {editingCatId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingCatId(null);
                        setCatForm({ id: '', name: '', tamil: '', description: '' });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary">
                    {editingCatId ? 'Update Category' : 'Add Category'}
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <div className="admin-cat-summary">
                  {categories.map((cat) => (
                    <div key={cat.id} className="admin-cat-summary__row">
                      <div>
                        <strong>{cat.name}</strong>
                        {cat.tamil && <span className="admin-muted"> · {cat.tamil}</span>}
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setCatForm(cat);
                          }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => {
                            if (window.confirm(`Delete category "${cat.name}"?`)) {
                              deleteCategory(cat.id);
                              showToast('Category deleted.');
                            }
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="admin-section">
              <form className="admin-card" onSubmit={handleSaveReview}>
                <div className="admin-card__head">
                  <h2>{editingRevId ? 'Edit Review' : 'Add Customer Review'}</h2>
                </div>
                <div className="admin-form-grid">
                  <div className="form-field">
                    <label className="form-label">Customer Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={revForm.author}
                      onChange={(e) => setRevForm({ ...revForm, author: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Product Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={revForm.product}
                      onChange={(e) => setRevForm({ ...revForm, product: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-field" style={{ marginTop: '0.85rem' }}>
                  <label className="form-label">Review Quote *</label>
                  <textarea
                    className="form-textarea"
                    value={revForm.quote}
                    onChange={(e) => setRevForm({ ...revForm, quote: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-editor__foot">
                  {editingRevId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingRevId(null);
                        setRevForm({ id: '', author: '', product: '', rating: 5, quote: '' });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary">
                    {editingRevId ? 'Update Review' : 'Add Review'}
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <div className="admin-cat-summary">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="admin-cat-summary__row">
                      <div>
                        <strong>{rev.author}</strong> <span className="admin-muted">({rev.product})</span>
                        <p className="admin-muted" style={{ marginTop: '0.25rem' }}>{rev.quote}</p>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => {
                            deleteReview(rev.id);
                            showToast('Review deleted.');
                          }}
                          title="Delete review"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'stock' && (
            <div className="admin-section">
              <div className="admin-card">
                <div className="admin-card__head">
                  <div>
                    <h2>Stock Management</h2>
                    <p className="admin-muted">
                      Monitor all products and variant stock levels. Any product with a 0-stock variant is marked Sold Out automatically.
                    </p>
                  </div>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Variant Stock</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => {
                        const vars = p.variants || [];
                        const hasZero = vars.some((v) => (typeof v.stock === 'number' ? v.stock : 10) <= 0);
                        const total = vars.reduce((s, v) => s + (typeof v.stock === 'number' ? v.stock : 10), 0);
                        return (
                          <tr key={p.id}>
                            <td>
                              <strong>{p.name}</strong>
                              {p.tamilName && <div className="admin-muted">{p.tamilName}</div>}
                            </td>
                            <td>{p.category}</td>
                            <td>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                {vars.map((v) => {
                                  const s = typeof v.stock === 'number' ? v.stock : 10;
                                  return (
                                    <button
                                      key={v.id}
                                      type="button"
                                      className="admin-count-badge tabular-nums"
                                      onClick={() => {
                                        setAdjustTarget({ product: p, variant: v });
                                        setAdjustType('PURCHASE');
                                        setAdjustQty('10');
                                        setAdjustNotes('');
                                      }}
                                      title="Click to adjust stock for this variant"
                                      style={{
                                        cursor: 'pointer',
                                        border: 'none',
                                        ...(s <= 0 ? { background: '#fee4e2', color: '#b42318' } : s <= 5 ? { background: '#fef3c7', color: '#b45309' } : {}),
                                      }}
                                    >
                                      {v.label}: {s} ✎
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                            <td>
                              {hasZero ? (
                                <span style={{ color: '#b42318', fontWeight: 700, fontSize: '0.78rem' }}>Sold Out</span>
                              ) : total <= 5 ? (
                                <span style={{ color: '#b45309', fontWeight: 700, fontSize: '0.78rem' }}>Low Stock ({total})</span>
                              ) : (
                                <span style={{ color: '#15803d', fontWeight: 600, fontSize: '0.78rem' }}>In Stock ({total})</span>
                              )}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => {
                                  setActiveTab('products');
                                  openEditProduct(p);
                                }}
                              >
                                Update Stock
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inventory Adjustment Modal */}
              {adjustTarget && (
                <div
                  className="admin-edit-backdrop"
                  role="dialog"
                  aria-modal="true"
                  onClick={() => setAdjustTarget(null)}
                >
                  <form
                    className="admin-edit-modal"
                    style={{ maxWidth: '460px' }}
                    onClick={(e) => e.stopPropagation()}
                    onSubmit={recordInventoryAdjustment}
                  >
                    <div className="admin-card__head">
                      <h2>Adjust Stock — {adjustTarget.product.name} ({adjustTarget.variant.label})</h2>
                      <button type="button" className="admin-icon-btn" onClick={() => setAdjustTarget(null)}>
                        <X size={18} />
                      </button>
                    </div>
                    <p className="admin-muted" style={{ marginBottom: '1rem' }}>
                      Current On Hand: <strong>{typeof adjustTarget.variant.stock === 'number' ? adjustTarget.variant.stock : 10}</strong>
                    </p>
                    <div className="form-field" style={{ marginBottom: '0.85rem' }}>
                      <label className="form-label">Transaction Type</label>
                      <select
                        className="form-input"
                        value={adjustType}
                        onChange={(e) => setAdjustType(e.target.value)}
                      >
                        <option value="PURCHASE">PURCHASE (Restock +)</option>
                        <option value="PRODUCTION_IN">PRODUCTION_IN (+)</option>
                        <option value="RETURN">RETURN (+)</option>
                        <option value="DAMAGE">DAMAGE (-)</option>
                        <option value="PRODUCTION_OUT">PRODUCTION_OUT (-)</option>
                        <option value="ADJUSTMENT">ADJUSTMENT (+)</option>
                      </select>
                    </div>
                    <div className="form-field" style={{ marginBottom: '0.85rem' }}>
                      <label className="form-label">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        className="form-input"
                        value={adjustQty}
                        onChange={(e) => setAdjustQty(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-field" style={{ marginBottom: '1.15rem' }}>
                      <label className="form-label">Notes (optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Batch #12 received"
                        value={adjustNotes}
                        onChange={(e) => setAdjustNotes(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setAdjustTarget(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save Adjustment
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Inventory Transactions Audit Ledger */}
              <div className="admin-card">
                <div className="admin-card__head">
                  <div>
                    <h2>Inventory Transactions (Audit Ledger)</h2>
                    <p className="admin-muted">
                      History of restocks, returns, damage, and manual stock adjustments.
                    </p>
                  </div>
                </div>
                {invTxList.length === 0 ? (
                  <p className="admin-muted">No inventory transactions recorded yet. Click any variant badge above to adjust stock.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Product / Variant</th>
                          <th>Type</th>
                          <th>Change</th>
                          <th>Balance After</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invTxList.map((tx) => (
                          <tr key={tx.id}>
                            <td className="admin-muted">{new Date(tx.created_at).toLocaleString()}</td>
                            <td>
                              <strong>{tx.product_name}</strong>
                              <span className="admin-muted"> · {tx.variant_label}</span>
                            </td>
                            <td><span className="admin-count-badge">{tx.transaction_type}</span></td>
                            <td className="tabular-nums" style={{ fontWeight: 700, color: tx.quantity_change >= 0 ? '#15803d' : '#b42318' }}>
                              {tx.quantity_change >= 0 ? `+${tx.quantity_change}` : tx.quantity_change}
                            </td>
                            <td className="tabular-nums"><strong>{tx.balance_after}</strong></td>
                            <td className="admin-muted">{tx.notes || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="admin-section">
              <div className="admin-card">
                <div className="admin-card__head">
                  <div>
                    <h2>Orders Management</h2>
                    <p className="admin-muted">Track and update customer order statuses.</p>
                  </div>
                </div>
                {invoices.length === 0 ? (
                  <p className="admin-muted">No orders yet. Completed checkout orders will appear here automatically.</p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ORDER ID</th>
                          <th>CUSTOMER DETAILS</th>
                          <th>DATE</th>
                          <th>TOTAL AMOUNT</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((inv) => {
                          const st = inv.status || 'Processing';
                          const isCancelled = st === 'Cancelled';
                          const isDelivered = st === 'Delivered';
                          return (
                            <tr key={inv.id}>
                              <td><strong>{inv.id}</strong></td>
                              <td>
                                <div><strong>{inv.customerName || 'Guest'}</strong></div>
                                <div className="admin-muted">{inv.email || inv.phone || ''}</div>
                              </td>
                              <td className="admin-muted">
                                {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-GB') : '-'}
                              </td>
                              <td className="tabular-nums"><strong>{formatPrice(inv.total || 0)}</strong></td>
                              <td>
                                <select
                                  className="admin-count-badge"
                                  value={st}
                                  onChange={(e) => {
                                    const nextStatus = e.target.value;
                                    try {
                                      const raw = localStorage.getItem('agamagil_store_v1');
                                      const parsed = raw ? JSON.parse(raw) : {};
                                      const nextInvs = (parsed.invoices || []).map((x) =>
                                        x.id === inv.id ? { ...x, status: nextStatus } : x
                                      );
                                      localStorage.setItem('agamagil_store_v1', JSON.stringify({ ...parsed, invoices: nextInvs }));
                                    } catch {}
                                    showToast(`Order ${inv.id} updated to ${nextStatus}.`);
                                  }}
                                  style={{
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    padding: '0.32rem 0.65rem',
                                    borderRadius: '999px',
                                    background: isCancelled ? '#fee4e2' : isDelivered ? '#dcfce7' : '#e0e7ff',
                                    color: isCancelled ? '#b42318' : isDelivered ? '#15803d' : '#1d4ed8',
                                  }}
                                >
                                  <option value="Payment Confirmed">Payment Confirmed</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Out for Delivery">Out for Delivery</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-secondary"
                                  style={{ padding: '0.32rem 0.7rem', fontSize: '0.78rem' }}
                                  onClick={() => {
                                    setSelectedInvoice(inv);
                                    setActiveTab('invoices');
                                  }}
                                >
                                  View Details
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="admin-section">
              <div className="admin-card">
                <div className="admin-card__head">
                  <div>
                    <h2>Create Coupon Code</h2>
                    <p className="admin-muted">
                      Coupons created here appear automatically in the customer cart drawer.
                    </p>
                  </div>
                </div>
                <form
                  className="admin-form-grid"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = newCouponCode.trim().toUpperCase();
                    const min = Math.max(0, Number(newCouponMin) || 0);
                    const pct = Math.min(90, Math.max(1, Number(newCouponPct) || 0));
                    if (!code) return;
                    const next = [
                      {
                        code,
                        label: `Extra ${pct}% off on orders above ₹${min}`,
                        type: 'pct',
                        value: pct,
                        min,
                      },
                      ...coupons.filter((c) => c.code !== code),
                    ];
                    saveCouponsList(next);
                    setNewCouponCode('');
                    showToast(`Coupon ${code} saved!`);
                  }}
                >
                  <div className="form-field">
                    <label className="form-label">Coupon Code *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. SAVE10"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Minimum Order Value (₹) *</label>
                    <input
                      type="number"
                      className="form-input"
                      min="0"
                      value={newCouponMin}
                      onChange={(e) => setNewCouponMin(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Discount Percentage (%) *</label>
                    <input
                      type="number"
                      className="form-input"
                      min="1"
                      max="90"
                      value={newCouponPct}
                      onChange={(e) => setNewCouponPct(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field" style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary">
                      <Plus size={15} />
                      <span>Save Coupon</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="admin-card">
                <div className="admin-card__head">
                  <h2>Active Coupons ({coupons.length})</h2>
                </div>
                <div className="admin-cat-summary">
                  {coupons.map((c) => (
                    <div key={c.code} className="admin-cat-summary__row">
                      <div>
                        <strong>{c.code}</strong>
                        <span className="admin-muted"> · {c.label}</span>
                      </div>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`Delete coupon ${c.code}`}
                        onClick={() => {
                          saveCouponsList(coupons.filter((x) => x.code !== c.code));
                          showToast(`Deleted coupon ${c.code}.`);
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'faqs' && (
            <div className="admin-section">
              <form className="admin-card" onSubmit={handleSaveFaq}>
                <div className="admin-card__head">
                  <h2>{editingFaqId ? 'Edit FAQ' : 'Add Straight Answer FAQ'}</h2>
                </div>
                <div className="form-field">
                  <label className="form-label">Question *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={faqForm.q}
                    onChange={(e) => setFaqForm({ ...faqForm, q: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field" style={{ marginTop: '0.85rem' }}>
                  <label className="form-label">Answer *</label>
                  <textarea
                    className="form-textarea"
                    value={faqForm.a}
                    onChange={(e) => setFaqForm({ ...faqForm, a: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-editor__foot">
                  {editingFaqId && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingFaqId(null);
                        setFaqForm({ id: '', q: '', a: '' });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary">
                    {editingFaqId ? 'Update FAQ' : 'Add FAQ'}
                  </button>
                </div>
              </form>

              <div className="admin-card">
                <div className="admin-cat-summary">
                  {faqs.map((item) => (
                    <div key={item.id} className="admin-cat-summary__row">
                      <div>
                        <strong>{item.q}</strong>
                        <p className="admin-muted" style={{ marginTop: '0.25rem' }}>{item.a}</p>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => {
                            setEditingFaqId(item.id);
                            setFaqForm(item);
                          }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn admin-icon-btn--danger"
                          onClick={() => {
                            deleteFaq(item.id);
                            showToast('FAQ deleted.');
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
