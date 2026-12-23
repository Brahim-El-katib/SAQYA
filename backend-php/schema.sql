-- ==========================================================================
-- SAQYA AgriTech — Production MySQL Database Schema
-- Compatible with MySQL 5.7+ / MariaDB / PHP PDO
-- ==========================================================================

CREATE DATABASE IF NOT EXISTS saqya_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE saqya_db;

-- 1. Users & Farmers Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_uid VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(191) NOT NULL UNIQUE,
    username VARCHAR(50) NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NULL,
    province VARCHAR(100) NULL,
    farm_name VARCHAR(150) NULL,
    bio TEXT NULL,
    avatar_url TEXT NULL,
    cover_url TEXT NULL,
    role ENUM('farmer', 'technician', 'admin') DEFAULT 'farmer',
    account_status ENUM('active', 'suspended', 'deactivated') DEFAULT 'active',
    suspension_reason TEXT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Farms Table
CREATE TABLE IF NOT EXISTS farms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    farm_uid VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    area_sqm DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    perimeter_m DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    crop_type VARCHAR(50) DEFAULT 'tomato',
    soil_type VARCHAR(50) DEFAULT 'clay',
    boundary_geojson LONGTEXT NOT NULL,
    center_lat DECIMAL(10, 7) NOT NULL,
    center_lng DECIMAL(10, 7) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Sub-Parcels Table (الأحواض المقسمة)
CREATE TABLE IF NOT EXISTS sub_parcels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    parcel_uid VARCHAR(64) NOT NULL UNIQUE,
    farm_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    crop_id VARCHAR(50) NOT NULL,
    area_sqm DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    polygon_coords LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Rover Sensor Measurements Table
CREATE TABLE IF NOT EXISTS measurements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id INT NOT NULL,
    zone_label VARCHAR(20) NOT NULL,
    lat DECIMAL(10, 7) NOT NULL,
    lng DECIMAL(10, 7) NOT NULL,
    x_offset_m DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    y_offset_m DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    z_offset_m DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    moisture_percent INT NOT NULL,
    moisture_status ENUM('excess', 'sufficient', 'moderate', 'low') NOT NULL,
    measured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    source ENUM('rover_live', 'manual_probe', 'demo') DEFAULT 'rover_live',
    FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Orders Table (طلبيات السوق الفلاحي)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NULL,
    farmer_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    region VARCHAR(100) NOT NULL,
    farm_address TEXT NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'cash_on_delivery',
    delivery_method VARCHAR(50) DEFAULT 'farm_express',
    status ENUM('confirmed', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'confirmed',
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id VARCHAR(50) NOT NULL,
    product_name VARCHAR(191) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    total_price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Multi-Vendor Stores Table (متاجر الفلاحين والتعاونيات)
CREATE TABLE IF NOT EXISTS stores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    store_uid VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    store_name VARCHAR(150) NOT NULL,
    store_handle VARCHAR(50) NULL UNIQUE,
    owner_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    whatsapp VARCHAR(30) NOT NULL,
    city VARCHAR(100) NOT NULL,
    category VARCHAR(50) DEFAULT 'irrigation',
    bio TEXT NULL,
    logo_url VARCHAR(255) NULL,
    banner_url VARCHAR(255) NULL,
    pack_id ENUM('free', 'starter', 'pro', 'vip', 'ads_banner', 'mega_vip') DEFAULT 'starter',
    is_verified TINYINT(1) DEFAULT 0,
    status ENUM('pending', 'approved', 'rejected', 'suspended') DEFAULT 'pending',
    rejection_reason TEXT NULL,
    suspension_reason TEXT NULL,
    total_sales_mad DECIMAL(12, 2) DEFAULT 0.00,
    profit_mad DECIMAL(12, 2) DEFAULT 0.00,
    items_sold INT DEFAULT 0,
    orders_count INT DEFAULT 0,
    daily_posts_today INT DEFAULT 0,
    last_post_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Store Products Table (منتجات المتاجر)
CREATE TABLE IF NOT EXISTS store_products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_uid VARCHAR(64) NOT NULL UNIQUE,
    store_id INT NOT NULL,
    name_ar VARCHAR(191) NOT NULL,
    name_fr VARCHAR(191) NULL,
    name_en VARCHAR(191) NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock_count INT NOT NULL DEFAULT 10,
    image_url TEXT NULL,
    description_ar TEXT NULL,
    description_fr TEXT NULL,
    description_en TEXT NULL,
    is_in_stock TINYINT(1) DEFAULT 1,
    moderation_status ENUM('approved', 'pending', 'rejected', 'suspended') DEFAULT 'approved',
    moderation_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Sponsored Carousel Banners (بانرات الإشهار في واجهة السوق)
CREATE TABLE IF NOT EXISTS sponsored_banners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    store_id INT NULL,
    title_ar VARCHAR(191) NOT NULL,
    title_fr VARCHAR(191) NULL,
    title_en VARCHAR(191) NULL,
    subtitle_ar TEXT NULL,
    subtitle_fr TEXT NULL,
    subtitle_en TEXT NULL,
    image_url TEXT NOT NULL,
    target_url VARCHAR(255) DEFAULT '/market',
    whatsapp VARCHAR(30) NULL,
    badge_ar VARCHAR(50) DEFAULT 'إشهار مميز',
    badge_fr VARCHAR(50) DEFAULT 'Sponsorisé',
    badge_en VARCHAR(50) DEFAULT 'Sponsored',
    start_date DATE NULL,
    end_date DATE NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Platform Analytics Table (إحصائيات المنصة المركزية)
CREATE TABLE IF NOT EXISTS platform_analytics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total_visits BIGINT DEFAULT 12480,
    last_visit_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Admin Audit Logs Table (سجل رقابة وتتبع قرارات الإدارة)
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    admin_id VARCHAR(64) NOT NULL,
    action VARCHAR(100) NOT NULL,
    target_entity VARCHAR(50) NOT NULL,
    target_id VARCHAR(64) NOT NULL,
    details TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Multi-Vendor Store Orders & Inquiries (طلبيات واستفسارات المتاجر)
CREATE TABLE IF NOT EXISTS store_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_uid VARCHAR(64) NOT NULL UNIQUE,
    store_id INT NOT NULL,
    buyer_user_id VARCHAR(64) NULL,
    product_name VARCHAR(191) NOT NULL,
    product_id VARCHAR(64) NULL,
    quantity INT NOT NULL DEFAULT 1,
    total_price_mad DECIMAL(10, 2) NOT NULL,
    buyer_name VARCHAR(150) NOT NULL,
    buyer_phone VARCHAR(30) NOT NULL,
    buyer_city VARCHAR(100) NOT NULL,
    buyer_notes TEXT NULL,
    payment_method VARCHAR(50) DEFAULT 'cash_on_delivery',
    status ENUM('pending', 'confirmed', 'processing', 'delivered', 'cancelled', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Farmer Community Feed & Posts (مجتمع ومنشورات الفلاحين)
CREATE TABLE IF NOT EXISTS community_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_uid VARCHAR(64) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    category ENUM('general', 'advice', 'question', 'showcase', 'crops') DEFAULT 'general',
    content TEXT NOT NULL,
    image_url LONGTEXT NULL,
    likes_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Community Post Comments (تعليقات مجتمع الفلاحين)
CREATE TABLE IF NOT EXISTS post_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comment_uid VARCHAR(64) NOT NULL UNIQUE,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


