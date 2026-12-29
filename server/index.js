import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { CATEGORY_META, PRODUCT_CATEGORIES, SAMPLE_PRODUCTS } from '../src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const PORT = Number(process.env.API_PORT || 4000);
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'agamagil_db',
  multipleStatements: true,
};

const DEFAULT_MEDIA = [
  { id: 'm-1', name: 'Groundnut Oil', url: '/images/products/groundnut-oil-1.jpg' },
  { id: 'm-2', name: 'Coconut Oil', url: '/images/products/coconut-oil-1.jpg' },
  { id: 'm-3', name: 'Sesame Oil', url: '/images/products/sesame-oil-1.jpg' },
  { id: 'm-4', name: 'Kangeyam Ghee', url: '/images/products/kangeyam-ghee-1.jpg' },
  { id: 'm-5', name: 'Turmeric Powder', url: '/images/products/turmeric-powder-1.jpg' },
  { id: 'm-6', name: 'Sambar Powder', url: '/images/products/sambar-powder-1.jpg' },
];

const DEFAULT_REVIEWS = [
  {
    id: 'home-rev-1',
    author: 'Meenakshi Sundaram',
    product: 'Kangeyam Ghee',
    rating: 5,
    quote: 'The aroma reminds me of homemade ghee prepared in our grandmother’s kitchen. Distinct grainy texture and tastes wonderfully clean with warm rice and dal.',
  },
  {
    id: 'home-rev-2',
    author: 'Revathi Balasubramanian',
    product: 'Sesame Oil',
    rating: 5,
    quote: 'Authentic nutty fragrance the moment you open the bottle. Works beautifully for idli podi, tamarind curries, and everyday South Indian cooking.',
  },
  {
    id: 'home-rev-3',
    author: 'Lakshmi Venkataraman',
    product: 'Turmeric Powder',
    rating: 5,
    quote: 'Rich natural ochre colour and unmistakable fresh-root fragrance. Half a pinch gives both sambar and warm turmeric milk incredible depth.',
  },
  {
    id: 'home-rev-4',
    author: 'Karthik Natarajan',
    product: 'Groundnut Oil',
    rating: 5,
    quote: 'Light, clean, and never greasy even for deep frying. You can immediately tell it is genuinely wood-pressed without any chemical refining.',
  },
  {
    id: 'home-rev-5',
    author: 'Priya Subramanian',
    product: 'Sambar Powder',
    rating: 5,
    quote: 'Balanced roast and fresh coriander-fenugreek aroma. It tastes just like freshly ground homemade sambar podi without being overly spicy.',
  },
  {
    id: 'home-rev-6',
    author: 'Anandhi Krishnan',
    product: 'Cashews & Almonds',
    rating: 5,
    quote: 'Crisp, sweet, and noticeably fresh compared to regular store packs. Our whole family enjoys them for morning soaking and festive sweets.',
  },
];

const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    q: 'Are Agamagil oils wood-pressed and completely unrefined?',
    a: 'Yes. Our Groundnut, Coconut, and Sesame oils are cold-extracted in traditional wooden presses without refining, bleaching, deodorising, or chemical solvents.',
  },
  {
    id: 'faq-2',
    q: 'How is Kangeyam Ghee prepared?',
    a: 'It is prepared using the traditional bilona method—culturing whole milk into curd, churning gently for butter, and slow-simmering over a low flame for natural grainy texture.',
  },
  {
    id: 'faq-3',
    q: 'Do your spices or masala powders contain artificial colours or preservatives?',
    a: 'Never. All our whole spices and small-batch masala powders are milled from cleaned, sun-cured ingredients with zero synthetic dyes, fillers, or preservatives.',
  },
  {
    id: 'faq-4',
    q: 'How should I store Agamagil products at home?',
    a: 'Keep all jars and bottles tightly closed in a cool, dry cupboard away from direct sunlight and stove steam, and always use a clean, dry spoon.',
  },
];

let pool;

function slugify(str) {
  return String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function initDatabase() {
  // 1. Run schema.sql (creates agamagil_db & tables if missing)
  const bootstrapConn = await mysql.createConnection({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    multipleStatements: true,
  });
  const schemaSql = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
  await bootstrapConn.query(schemaSql);
  await bootstrapConn.end();

  // 2. Create connection pool to agamagil_db
  pool = mysql.createPool({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
    database: DB_CONFIG.database,
    waitForConnections: true,
    connectionLimit: 10,
  });

  // 2b. Safe column migrations (preserves all existing records)
  const ensureColumn = async (table, column, definition) => {
    const [cols] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?',
      [DB_CONFIG.database, table, column]
    );
    if (cols[0].cnt === 0) {
      await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
      console.log(`Migrated: added ${table}.${column}`);
    }
  };
  await ensureColumn('products', 'description', 'TEXT');
  await ensureColumn('products', 'unit', "VARCHAR(40) DEFAULT 'g'");
  await ensureColumn('products', 'unit_note', "VARCHAR(255) DEFAULT ''");
  await ensureColumn('products', 'ingredients', 'TEXT');
  await ensureColumn('products', 'custom_info_json', 'JSON');
  await ensureColumn('product_variants', 'stock', 'INT DEFAULT 10');

  // 3. Auto-seed if categories table is empty
  const [catCountRows] = await pool.query('SELECT COUNT(*) AS cnt FROM categories');
  if (catCountRows[0].cnt === 0) {
    const cats = PRODUCT_CATEGORIES.filter((c) => c !== 'All');
    for (const name of cats) {
      const id = slugify(name);
      await pool.query(
        'INSERT IGNORE INTO categories (id, name, tamil_name, description) VALUES (?, ?, ?, ?)',
        [id, name, CATEGORY_META[name]?.tamil || '', CATEGORY_META[name]?.description || '']
      );
    }

    for (const p of SAMPLE_PRODUCTS) {
      const catId = slugify(p.category);
      await pool.query(
        `INSERT IGNORE INTO products
          (id, slug, name, tamil_name, category_id, image_url, gallery_json, shelf_life, storage_note, rating, review_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.slug,
          p.name,
          p.tamilName || '',
          catId,
          p.image,
          JSON.stringify(p.gallery || [p.image]),
          p.shelfLife || '9 months from packaging',
          p.storage || '',
          p.rating || 5,
          p.reviewCount || 1,
        ]
      );
      const variants = p.variants || [];
      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        await pool.query(
          `INSERT IGNORE INTO product_variants (id, product_id, weight_label, price, unit_note, sort_order)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [v.id || `${p.id}-v-${i}`, p.id, v.label, Number(v.price) || 0, v.unitNote || '', i]
        );
      }
    }

    for (const m of DEFAULT_MEDIA) {
      await pool.query('INSERT IGNORE INTO media_library (id, name, image_url) VALUES (?, ?, ?)', [
        m.id,
        m.name,
        m.url,
      ]);
    }

    for (const r of DEFAULT_REVIEWS) {
      await pool.query(
        'INSERT IGNORE INTO reviews (id, author_name, product_name, rating, quote) VALUES (?, ?, ?, ?, ?)',
        [r.id, r.author, r.product, r.rating, r.quote]
      );
    }

    for (let i = 0; i < DEFAULT_FAQS.length; i++) {
      const f = DEFAULT_FAQS[i];
      await pool.query(
        'INSERT IGNORE INTO faqs (id, question, answer, sort_order) VALUES (?, ?, ?, ?)',
        [f.id, f.q, f.a, i]
      );
    }
    console.log(`Seeded ${SAMPLE_PRODUCTS.length} products into MySQL (${DB_CONFIG.database}).`);
  }
}

async function fetchFullStore() {
  const [catRows] = await pool.query('SELECT * FROM categories ORDER BY created_at ASC');
  const catMap = Object.fromEntries(catRows.map((c) => [c.id, c.name]));

  const [prodRows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
  const [varRows] = await pool.query('SELECT * FROM product_variants ORDER BY sort_order ASC');
  const variantsByProd = {};
  for (const v of varRows) {
    if (!variantsByProd[v.product_id]) variantsByProd[v.product_id] = [];
    variantsByProd[v.product_id].push({
      id: v.id,
      label: v.weight_label,
      price: Number(v.price),
      stock: typeof v.stock === 'number' ? v.stock : 10,
      inStock: (typeof v.stock === 'number' ? v.stock : 10) > 0,
      unitNote: v.unit_note || '',
    });
  }

  const mapProduct = (p) => {
    let gallery = [p.image_url];
    try {
      const parsed = typeof p.gallery_json === 'string' ? JSON.parse(p.gallery_json) : p.gallery_json;
      if (Array.isArray(parsed) && parsed.length > 0) gallery = parsed;
    } catch {
      // ignore
    }
    let customInfo = [];
    try {
      const parsedInfo =
        typeof p.custom_info_json === 'string' ? JSON.parse(p.custom_info_json) : p.custom_info_json;
      if (Array.isArray(parsedInfo)) customInfo = parsedInfo;
    } catch {
      // ignore
    }
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      tamilName: p.tamil_name || '',
      category: catMap[p.category_id] || 'Oils & Ghee',
      description: p.description || '',
      unit: p.unit || 'g',
      unitNote: p.unit_note || '',
      image: p.image_url,
      gallery,
      imageAlt: `${p.name} — Agamagil`,
      ingredients: p.ingredients || '',
      shelfLife: p.shelf_life || '',
      storage: p.storage_note || '',
      customInfo,
      details: {
        ingredients: p.ingredients || `100% pure ${p.name}`,
        storage: p.storage_note || 'Store in a cool, dry place away from direct sunlight.',
        shelfLife: p.shelf_life || '',
      },
      rating: Number(p.rating) || 5,
      reviewCount: Number(p.review_count) || 1,
      deletedAt: p.deleted_at ? new Date(p.deleted_at).toISOString() : null,
      variants: variantsByProd[p.id] || [],
    };
  };

  const products = prodRows.filter((p) => !p.deleted_at).map(mapProduct);
  const trashedProducts = prodRows.filter((p) => p.deleted_at).map(mapProduct);

  const [mediaRows] = await pool.query('SELECT * FROM media_library ORDER BY created_at DESC');
  const [revRows] = await pool.query('SELECT * FROM reviews ORDER BY created_at DESC');
  const [faqRows] = await pool.query('SELECT * FROM faqs ORDER BY sort_order ASC, created_at ASC');
  const [invRows] = await pool.query('SELECT * FROM invoices ORDER BY created_at DESC');
  const [invItemRows] = await pool.query('SELECT * FROM invoice_items');

  const itemsByInv = {};
  for (const it of invItemRows) {
    if (!itemsByInv[it.invoice_id]) itemsByInv[it.invoice_id] = [];
    itemsByInv[it.invoice_id].push({
      name: it.product_name,
      variantLabel: it.weight_label,
      quantity: it.quantity,
      price: Number(it.unit_price),
    });
  }

  return {
    products,
    trashedProducts,
    categories: catRows.map((c) => ({
      id: c.id,
      name: c.name,
      tamil: c.tamil_name || '',
      description: c.description || '',
    })),
    mediaLibrary: mediaRows.map((m) => ({ id: m.id, name: m.name, url: m.image_url })),
    reviews: revRows.map((r) => ({
      id: r.id,
      author: r.author_name,
      product: r.product_name,
      rating: r.rating,
      quote: r.quote,
    })),
    faqs: faqRows.map((f) => ({ id: f.id, q: f.question, a: f.answer })),
    invoices: invRows.map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoice_number,
      createdAt: inv.created_at,
      customerName: inv.customer_name,
      customerPhone: inv.customer_phone,
      customerAddress: inv.customer_address,
      paymentMethod: inv.payment_method,
      paymentId: inv.payment_ref,
      status: inv.payment_status,
      subtotal: Number(inv.subtotal),
      deliveryFee: Number(inv.delivery_fee),
      total: Number(inv.total),
      items: itemsByInv[inv.id] || [],
    })),
  };
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, db: DB_CONFIG.database }));

app.get('/api/store', async (_req, res) => {
  try {
    res.json(await fetchFullStore());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Products CRUD
async function upsertProductInDb(p) {
  const [cats] = await pool.query('SELECT id FROM categories WHERE name = ? LIMIT 1', [p.category]);
  const catId = cats[0]?.id || slugify(p.category || 'oils-ghee');

  await pool.query(
    `INSERT INTO products
      (id, slug, name, tamil_name, category_id, description, unit, unit_note, image_url, gallery_json, ingredients, shelf_life, storage_note, custom_info_json, rating, review_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       name = VALUES(name),
       tamil_name = VALUES(tamil_name),
       category_id = VALUES(category_id),
       description = VALUES(description),
       unit = VALUES(unit),
       unit_note = VALUES(unit_note),
       image_url = VALUES(image_url),
       gallery_json = VALUES(gallery_json),
       ingredients = VALUES(ingredients),
       shelf_life = VALUES(shelf_life),
       storage_note = VALUES(storage_note),
       custom_info_json = VALUES(custom_info_json)`,
    [
      p.id,
      p.slug || slugify(p.name),
      p.name,
      p.tamilName || '',
      catId,
      p.description || '',
      p.unit || 'g',
      p.unitNote || '',
      p.image || '',
      JSON.stringify(Array.isArray(p.gallery) ? p.gallery.slice(0, 4) : p.image ? [p.image] : []),
      p.ingredients || '',
      p.shelfLife || '',
      p.storage || '',
      JSON.stringify(Array.isArray(p.customInfo) ? p.customInfo : []),
      p.rating || 5,
      p.reviewCount || 1,
    ]
  );

  await pool.query('DELETE FROM product_variants WHERE product_id = ?', [p.id]);
  const variants = p.variants || [];
  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    const stockVal = typeof v.stock === 'number' ? Math.max(0, Math.floor(v.stock)) : 10;
    await pool.query(
      'INSERT INTO product_variants (id, product_id, weight_label, price, stock, unit_note, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [v.id || `${p.id}-v-${i}`, p.id, v.label, Number(v.price) || 0, stockVal, v.unitNote || '', i]
    );
  }
}

app.put('/api/products/:id/gallery', async (req, res) => {
  try {
    const gallery = Array.isArray(req.body?.gallery) ? req.body.gallery.filter(Boolean).slice(0, 4) : [];
    const mainImage = req.body?.image || gallery[0] || '';
    await pool.query(
      'UPDATE products SET image_url = ?, gallery_json = ? WHERE id = ?',
      [mainImage, JSON.stringify(gallery), req.params.id]
    );
    res.json({ ok: true, image: mainImage, gallery });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    await upsertProductInDb(req.body);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products/bulk', async (req, res) => {
  try {
    const list = Array.isArray(req.body?.products) ? req.body.products : [];
    for (const p of list) {
      await upsertProductInDb(p);
    }
    res.json({ ok: true, count: list.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    await upsertProductInDb({ ...req.body, id: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await pool.query('UPDATE products SET deleted_at = NOW() WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products/:id/restore', async (req, res) => {
  try {
    await pool.query('UPDATE products SET deleted_at = NULL WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id/permanent', async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/trash', async (_req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE deleted_at IS NOT NULL');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Categories
app.post('/api/categories', async (req, res) => {
  try {
    const { id, name, tamil, description } = req.body;
    await pool.query(
      'INSERT INTO categories (id, name, tamil_name, description) VALUES (?, ?, ?, ?)',
      [id || slugify(name), name, tamil || '', description || '']
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/categories/:id', async (req, res) => {
  try {
    const { name, tamil, description } = req.body;
    await pool.query(
      'UPDATE categories SET name = ?, tamil_name = ?, description = ? WHERE id = ?',
      [name, tamil || '', description || '', req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/categories/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reviews
app.post('/api/reviews', async (req, res) => {
  try {
    const { id, author, product, rating, quote } = req.body;
    await pool.query(
      'INSERT INTO reviews (id, author_name, product_name, rating, quote) VALUES (?, ?, ?, ?, ?)',
      [id, author, product || 'Agamagil', rating || 5, quote]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reviews/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FAQs
app.post('/api/faqs', async (req, res) => {
  try {
    const { id, q, a } = req.body;
    await pool.query('INSERT INTO faqs (id, question, answer) VALUES (?, ?, ?)', [id, q, a]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/faqs/:id', async (req, res) => {
  try {
    const { q, a } = req.body;
    await pool.query('UPDATE faqs SET question = ?, answer = ? WHERE id = ?', [q, a, req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/faqs/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM faqs WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Media Library
app.post('/api/media', async (req, res) => {
  try {
    const list = Array.isArray(req.body?.images) ? req.body.images : [];
    for (const img of list) {
      await pool.query('INSERT IGNORE INTO media_library (id, name, image_url) VALUES (?, ?, ?)', [
        img.id,
        img.name,
        img.url,
      ]);
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/media/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM media_library WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Invoices
app.post('/api/invoices', async (req, res) => {
  try {
    const inv = req.body;
    await pool.query(
      `INSERT INTO invoices
        (id, invoice_number, customer_name, customer_phone, customer_address, payment_method, payment_ref, payment_status, subtotal, delivery_fee, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        inv.id,
        inv.invoiceNumber,
        inv.customerName || 'Customer',
        inv.customerPhone || '',
        inv.customerAddress || '',
        inv.paymentMethod || 'Razorpay',
        inv.paymentId || '',
        inv.status || 'Paid',
        Number(inv.subtotal) || 0,
        Number(inv.deliveryFee) || 0,
        Number(inv.total) || 0,
      ]
    );
    for (const it of inv.items || []) {
      await pool.query(
        'INSERT INTO invoice_items (invoice_id, product_name, weight_label, quantity, unit_price) VALUES (?, ?, ?, ?, ?)',
        [inv.id, it.name, it.variantLabel || '', Number(it.quantity) || 1, Number(it.price) || 0]
      );
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/invoices/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM invoices WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Forgot Password Email (SMTP via Nodemailer — sends to ANY email address)
app.post('/api/auth/forgot-password', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const smtpHost = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpFromName = String(process.env.SMTP_FROM_NAME || 'Agamagil').trim();

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      error:
        'Email sending is not configured yet. Add SMTP_USER and SMTP_PASS (16-char Gmail App Password) in .env.local and restart the backend server.',
    });
  }

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.default.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const resetToken = Buffer.from(
      JSON.stringify({ email, exp: Date.now() + 30 * 60 * 1000 })
    ).toString('base64url');
    const baseUrl = req.headers.origin || 'http://localhost:5173';
    const resetLink = `${baseUrl}/account?reset=${resetToken}`;

    await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpUser}>`,
      to: email,
      subject: 'Agamagil — Password Reset Link',
      text: `We received a request to reset your Agamagil password for ${email}.\n\nOpen this link to set a new password (valid for 30 minutes):\n${resetLink}\n\nIf you did not request this, you can safely ignore this email.`,
      html: `
        <div style="font-family:Georgia,serif;color:#123B2A;background:#F1EEE3;padding:28px;border-radius:10px;max-width:520px;margin:0 auto;border:1px solid #d9d2bf;">
          <h2 style="margin-top:0;color:#123B2A;">Reset your Agamagil password</h2>
          <p style="line-height:1.6;">We received a request to reset the password for <strong>${email}</strong>.</p>
          <p style="margin:24px 0;">
            <a href="${resetLink}" style="background:#123B2A;color:#FAF8F2;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;font-family:Arial,sans-serif;font-weight:600;">
              Reset Password
            </a>
          </p>
          <p style="font-size:12px;color:#5A4B3C;line-height:1.5;">This link is valid for 30 minutes. If the button does not work, copy and paste this link into your browser:<br />${resetLink}</p>
          <p style="font-size:12px;color:#5A4B3C;margin-top:16px;">If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return res.json({ ok: true });
  } catch (err) {
    if (err.code === 'EAUTH') {
      return res.status(500).json({
        error:
          'SMTP authentication failed. For Gmail, use a 16-character App Password (not your normal Gmail password).',
      });
    }
    return res.status(500).json({ error: `Failed to send email: ${err.message}` });
  }
});

// In-memory Email OTP store (30-second expiry)
const otpStore = new Map();

app.post('/api/auth/send-otp', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const smtpHost = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpFromName = String(process.env.SMTP_FROM_NAME || 'Agamagil').trim();

  if (!smtpUser || !smtpPass) {
    return res.status(503).json({
      error: 'Email sending is not configured in .env.local.',
    });
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(email, { otp, exp: Date.now() + 30 * 1000 });

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.default.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpUser}>`,
      to: email,
      subject: `Agamagil — Your Verification OTP: ${otp}`,
      text: `Your Agamagil checkout verification OTP is ${otp}. This code is valid for 30 seconds.`,
      html: `
        <div style="font-family:Georgia,serif;color:#123B2A;background:#F1EEE3;padding:28px;border-radius:10px;max-width:480px;margin:0 auto;border:1px solid #d9d2bf;">
          <h2 style="margin-top:0;color:#123B2A;">Agamagil Verification OTP</h2>
          <p style="line-height:1.6;">Use this 6-digit code to verify <strong>${email}</strong> and continue checkout:</p>
          <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#123B2A;background:#ffffff;padding:14px 20px;border-radius:8px;text-align:center;border:1px solid #d9d2bf;">${otp}</p>
          <p style="font-size:12px;color:#5A4B3C;">This OTP expires in <strong>30 seconds</strong>. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return res.json({ ok: true, expiresIn: 30 });
  } catch (err) {
    return res.status(500).json({ error: `Failed to send OTP email: ${err.message}` });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  const record = otpStore.get(email);
  if (!record) {
    return res.status(400).json({ error: 'No OTP found for this email. Please click Resend OTP.' });
  }
  if (Date.now() > record.exp) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired. Please click Resend OTP.' });
  }
  if (record.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP. Please check your email and try again.' });
  }
  otpStore.delete(email);
  return res.json({ ok: true });
});

// ==========================================
// INVENTORY MANAGEMENT (MySQL Audit Ledger)
// ==========================================
async function ensureInventoryTable() {
  if (typeof pool === 'undefined' || !pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inventory_transactions (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      product_id VARCHAR(100) NOT NULL,
      product_name VARCHAR(200) NOT NULL,
      variant_id VARCHAR(100) NOT NULL,
      variant_label VARCHAR(80) NOT NULL,
      transaction_type VARCHAR(30) NOT NULL,
      quantity_change DECIMAL(12,3) NOT NULL,
      balance_after DECIMAL(12,3) NOT NULL,
      reference_type VARCHAR(30) DEFAULT 'MANUAL',
      reference_id VARCHAR(64) DEFAULT NULL,
      notes VARCHAR(300) DEFAULT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_inv_tx_variant_created (variant_id, created_at)
    )
  `);
}

app.get('/api/inventory/transactions', async (_req, res) => {
  try {
    await ensureInventoryTable();
    const [rows] = await pool.query(
      'SELECT * FROM inventory_transactions ORDER BY created_at DESC LIMIT 200'
    );
    return res.json({ transactions: rows });
  } catch (err) {
    return res.status(500).json({ error: `Failed to load inventory transactions: ${err.message}` });
  }
});

app.post('/api/inventory/adjust', async (req, res) => {
  try {
    await ensureInventoryTable();
    const {
      productId,
      productName,
      variantId,
      variantLabel,
      transactionType,
      quantityChange,
      notes,
      referenceType = 'MANUAL',
      referenceId = null,
    } = req.body || {};

    const delta = Number(quantityChange);
    if (!variantId || !Number.isFinite(delta)) {
      return res.status(400).json({ error: 'variantId and numeric quantityChange are required.' });
    }

    const [vRows] = await pool.query('SELECT stock FROM product_variants WHERE id = ? LIMIT 1', [variantId]);
    const currentStock = vRows.length > 0 ? Number(vRows[0].stock ?? 0) : 0;
    const balanceAfter = Math.max(0, currentStock + delta);

    if (vRows.length > 0) {
      await pool.query('UPDATE product_variants SET stock = ? WHERE id = ?', [balanceAfter, variantId]);
    }

    const [result] = await pool.query(
      `INSERT INTO inventory_transactions
        (product_id, product_name, variant_id, variant_label, transaction_type, quantity_change, balance_after, reference_type, reference_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(productId || ''),
        String(productName || ''),
        String(variantId),
        String(variantLabel || ''),
        String(transactionType || 'ADJUSTMENT'),
        delta,
        balanceAfter,
        String(referenceType),
        referenceId ? String(referenceId) : null,
        notes ? String(notes).slice(0, 300) : null,
      ]
    );

    return res.json({
      ok: true,
      id: result.insertId,
      balanceAfter,
    });
  } catch (err) {
    return res.status(500).json({ error: `Inventory adjustment failed: ${err.message}` });
  }
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Agamagil MySQL API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MySQL connection failed:', err.message);
    process.exit(1);
  });
