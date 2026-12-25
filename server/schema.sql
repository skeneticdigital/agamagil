-- ============================================================================
-- Agamagil E-Commerce — Production MySQL Database Schema
-- Run in MySQL Workbench / phpMyAdmin / MySQL CLI
-- ============================================================================

CREATE DATABASE IF NOT EXISTS agamagil_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agamagil_db;

-- 1. Categories
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  tamil_name VARCHAR(160) DEFAULT '',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Bulk Uploaded Product Image Library
CREATE TABLE IF NOT EXISTS media_library (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  image_url LONGTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Products (Soft-Delete via deleted_at for Admin Trash & Recover)
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(160) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  tamil_name VARCHAR(180) DEFAULT '',
  category_id VARCHAR(64) NOT NULL,
  description TEXT,
  unit VARCHAR(40) DEFAULT 'g',
  unit_note VARCHAR(255) DEFAULT '',
  image_url LONGTEXT NOT NULL,
  gallery_json JSON,
  ingredients TEXT,
  shelf_life VARCHAR(120) DEFAULT '',
  storage_note TEXT,
  custom_info_json JSON,
  rating DECIMAL(2,1) DEFAULT 5.0,
  review_count INT DEFAULT 0,
  deleted_at DATETIME NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE
);

-- 4. Product Weights & Manual Prices (Unlimited variants per product)
CREATE TABLE IF NOT EXISTS product_variants (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  weight_label VARCHAR(60) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 10,
  unit_note VARCHAR(120) DEFAULT '',
  sort_order INT DEFAULT 0,
  CONSTRAINT fk_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 5. Customer Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(64) PRIMARY KEY,
  author_name VARCHAR(120) NOT NULL,
  product_name VARCHAR(160) DEFAULT 'Agamagil',
  rating TINYINT DEFAULT 5,
  quote TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Straight Answers (FAQs)
CREATE TABLE IF NOT EXISTS faqs (
  id VARCHAR(64) PRIMARY KEY,
  question VARCHAR(300) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Invoices & Orders (Auto-generated on Razorpay / COD checkout)
CREATE TABLE IF NOT EXISTS invoices (
  id VARCHAR(64) PRIMARY KEY,
  invoice_number VARCHAR(40) NOT NULL UNIQUE,
  customer_name VARCHAR(160) DEFAULT 'Customer',
  customer_phone VARCHAR(30) DEFAULT '',
  customer_address TEXT,
  payment_method VARCHAR(60) NOT NULL,
  payment_ref VARCHAR(120) DEFAULT '',
  payment_status VARCHAR(40) DEFAULT 'Paid',
  subtotal DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) DEFAULT 0.00,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  weight_label VARCHAR(60) DEFAULT '',
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
);
