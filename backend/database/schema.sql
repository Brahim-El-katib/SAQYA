-- ============================================================================
-- SAQYA App 1 — Farm IoT & Smart Irrigation Ecosystem Database Schema
-- Multi-tenant Farmer Management, Field Geometries, Telemetry & Robotic Missions
-- Standard: MySQL 8.0+ / MariaDB 10.4+ (Compatible with XAMPP, Laragon, Cloud DB)
-- Collation: utf8mb4_unicode_ci (Supports Arabic, French, English & Geometries)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `saqya_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `saqya_db`;

-- ----------------------------------------------------------------------------
-- 1. Farmers & Platform Administrators (الحسابات والمستخدمين)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `username` VARCHAR(80) NOT NULL UNIQUE,
    `phone` VARCHAR(40) DEFAULT NULL,
    `province` VARCHAR(120) DEFAULT NULL,
    `farm_name` VARCHAR(150) DEFAULT NULL,
    `role` ENUM('farmer', 'admin', 'technician') NOT NULL DEFAULT 'farmer',
    `account_status` ENUM('active', 'suspended', 'deactivated') NOT NULL DEFAULT 'active',
    `bio` TEXT DEFAULT NULL,
    `avatar_url` VARCHAR(500) DEFAULT NULL,
    `cover_url` VARCHAR(500) DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_users_email` (`email`),
    INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Authentication Tokens / Sessions (جلسات المصادقة)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `auth_tokens` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(64) NOT NULL,
    `token` VARCHAR(255) NOT NULL UNIQUE,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `user_agent` VARCHAR(255) DEFAULT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_tokens_user` (`user_id`),
    INDEX `idx_tokens_token` (`token`),
    CONSTRAINT `fk_tokens_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Farms & Agricultural Parcels (الضيعات والقطع الفلاحية — أرضي)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `farms` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `province` VARCHAR(120) NOT NULL,
    `crop_type` VARCHAR(100) NOT NULL,
    `total_area_ha` DECIMAL(8, 2) NOT NULL DEFAULT 1.00,
    `total_area_sqm` DECIMAL(12, 2) NOT NULL DEFAULT 10000.00,
    `soil_type` VARCHAR(80) DEFAULT 'clay_loam', -- clay_loam, sandy, silty, calcaire
    `irrigation_type` VARCHAR(80) DEFAULT 'drip', -- drip, sprinkler, pivot, surface
    `water_sources` JSON DEFAULT NULL, -- Wells, Basin, Solar Pump info
    `boundaries_geojson` LONGTEXT DEFAULT NULL, -- GeoJSON Feature / Polygon coordinates
    `center_lat` DECIMAL(10, 7) DEFAULT 30.4278,
    `center_lng` DECIMAL(10, 7) DEFAULT -8.8778,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_farms_user` (`user_id`),
    INDEX `idx_farms_province` (`province`),
    CONSTRAINT `fk_farms_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. SAQYA Smart Robot Devices (روبوت سُقيا والعتاد الميداني)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `robot_devices` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `farm_id` VARCHAR(64) NOT NULL,
    `serial_number` VARCHAR(100) NOT NULL UNIQUE,
    `model` VARCHAR(80) NOT NULL DEFAULT 'SAQYA V1 Rover',
    `firmware_version` VARCHAR(40) NOT NULL DEFAULT 'v1.4.2-b',
    `status` ENUM('idle', 'navigating', 'measuring', 'charging', 'offline') NOT NULL DEFAULT 'idle',
    `battery_pct` INT NOT NULL DEFAULT 100,
    `solar_charging` TINYINT(1) NOT NULL DEFAULT 1,
    `current_lat` DECIMAL(10, 7) DEFAULT NULL,
    `current_lng` DECIMAL(10, 7) DEFAULT NULL,
    `last_heartbeat` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_robot_farm` (`farm_id`),
    CONSTRAINT `fk_robot_farm` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Soil Moisture & IoT Telemetry Measurements (فحوصات التيليميتري ورطوبة التربة)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `soil_telemetry` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `farm_id` VARCHAR(64) NOT NULL,
    `robot_id` VARCHAR(64) DEFAULT NULL,
    `probe_label` VARCHAR(50) DEFAULT 'Probe-L1',
    `moisture_pct` DECIMAL(5, 2) NOT NULL, -- e.g. 48.50%
    `soil_temp_c` DECIMAL(5, 2) DEFAULT 21.40,
    `ambient_temp_c` DECIMAL(5, 2) DEFAULT 24.50,
    `depth_level` VARCHAR(50) DEFAULT 'depth_20cm', -- 10cm, 20cm, 40cm
    `status` ENUM('optimal', 'moderate', 'urgent') NOT NULL DEFAULT 'optimal', -- optimal (شاربة), moderate (معتدلة), urgent (عطشانة)
    `latitude` DECIMAL(10, 7) DEFAULT NULL,
    `longitude` DECIMAL(10, 7) DEFAULT NULL,
    `recorded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_telemetry_farm` (`farm_id`),
    INDEX `idx_telemetry_recorded` (`recorded_at`),
    CONSTRAINT `fk_telemetry_farm` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Robot Autonomous Missions (مهام المسح والري الذكي للروبوت)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `robot_missions` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `farm_id` VARCHAR(64) NOT NULL,
    `robot_id` VARCHAR(64) DEFAULT NULL,
    `title` VARCHAR(150) NOT NULL,
    `mission_type` ENUM('soil_scan', 'precision_irrigation', 'boundary_patrol', 'depth_check') NOT NULL DEFAULT 'soil_scan',
    `status` ENUM('pending', 'in_progress', 'completed', 'aborted') NOT NULL DEFAULT 'pending',
    `progress_pct` INT NOT NULL DEFAULT 0,
    `waypoints_geojson` LONGTEXT DEFAULT NULL,
    `started_at` DATETIME DEFAULT NULL,
    `completed_at` DATETIME DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_missions_farm` (`farm_id`),
    CONSTRAINT `fk_missions_farm` FOREIGN KEY (`farm_id`) REFERENCES `farms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. App 1 Pack Subscriptions (طلبات باقات سُقيا والعتاد الفلاحي)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pack_subscriptions` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(64) NOT NULL,
    `pack_id` VARCHAR(50) NOT NULL, -- diy, pro, vip
    `pack_name` VARCHAR(150) NOT NULL,
    `pack_title` VARCHAR(200) NOT NULL,
    `price_mad` DECIMAL(10, 2) NOT NULL,
    `billing_cycle` VARCHAR(40) NOT NULL DEFAULT 'oneTime', -- oneTime, annual
    `customer_name` VARCHAR(150) NOT NULL,
    `farm_name` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(40) NOT NULL,
    `province` VARCHAR(120) NOT NULL,
    `notes` TEXT DEFAULT NULL,
    `status` ENUM('pending_confirmation', 'approved', 'rejected') NOT NULL DEFAULT 'pending_confirmation',
    `admin_notes` TEXT DEFAULT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `approved_at` DATETIME DEFAULT NULL,
    INDEX `idx_packs_user` (`user_id`),
    INDEX `idx_packs_status` (`status`),
    CONSTRAINT `fk_packs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Notifications & Alerts (الإشعارات وتنبيهات التربة والطقس)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `farmer_notifications` (
    `id` VARCHAR(64) NOT NULL PRIMARY KEY,
    `user_id` VARCHAR(64) NOT NULL,
    `category` ENUM('irrigation', 'robot', 'weather', 'order', 'system') NOT NULL DEFAULT 'irrigation',
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `is_read` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_notif_user` (`user_id`),
    INDEX `idx_notif_read` (`is_read`),
    CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
