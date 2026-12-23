<?php
// ============================================================================
// SAQYA App 1 — Database Connection Manager (PDO)
// Seamless support for MySQL / MariaDB (XAMPP, Laragon, Cloud)
// Automatic SQLite Fallback for Zero-Configuration Local Development
// ============================================================================

class Database {
    private static ?PDO $instance = null;

    public static function getConnection(): PDO {
        if (self::$instance !== null) {
            return self::$instance;
        }

        // Configuration via environment or standard defaults
        $dbHost = getenv('DB_HOST') ?: '127.0.0.1';
        $dbPort = getenv('DB_PORT') ?: '3306';
        $dbName = getenv('DB_NAME') ?: 'saqya_db';
        $dbUser = getenv('DB_USER') ?: 'root';
        $dbPass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '';

        // 1. Try MySQL Connection
        try {
            $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];

            self::$instance = new PDO($dsn, $dbUser, $dbPass, $options);
            return self::$instance;
        } catch (PDOException $e) {
            // If MySQL database doesn't exist yet, attempt auto-creation
            if (str_contains($e->getMessage(), 'Unknown database')) {
                try {
                    $rootDsn = "mysql:host={$dbHost};port={$dbPort};charset=utf8mb4";
                    $initPdo = new PDO($rootDsn, $dbUser, $dbPass);
                    $initPdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
                    self::$instance = new PDO($dsn, $dbUser, $dbPass, $options);
                    self::runMigrations(self::$instance, 'mysql');
                    return self::$instance;
                } catch (Exception $initErr) {
                    // Fallthrough to SQLite
                }
            }

            // 2. Fallback to Local SQLite for Zero-Configuration Reliability
            $sqlitePath = dirname(__DIR__) . '/database/saqya.sqlite';
            $sqliteDsn = "sqlite:{$sqlitePath}";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ];

            self::$instance = new PDO($sqliteDsn, null, null, $options);
            self::runMigrations(self::$instance, 'sqlite');
            return self::$instance;
        }
    }

    private static function runMigrations(PDO $pdo, string $driver): void {
        if ($driver === 'sqlite') {
            // Create SQLite tables if they do not exist
            $pdo->exec("
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    password_hash TEXT NOT NULL,
                    full_name TEXT NOT NULL,
                    username TEXT UNIQUE NOT NULL,
                    phone TEXT,
                    province TEXT,
                    farm_name TEXT,
                    role TEXT DEFAULT 'farmer',
                    account_status TEXT DEFAULT 'active',
                    bio TEXT,
                    avatar_url TEXT,
                    cover_url TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS auth_tokens (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    token TEXT UNIQUE NOT NULL,
                    ip_address TEXT,
                    user_agent TEXT,
                    expires_at DATETIME NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS farms (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    province TEXT NOT NULL,
                    crop_type TEXT NOT NULL,
                    total_area_ha REAL DEFAULT 1.0,
                    total_area_sqm REAL DEFAULT 10000.0,
                    soil_type TEXT DEFAULT 'clay_loam',
                    irrigation_type TEXT DEFAULT 'drip',
                    water_sources TEXT,
                    boundaries_geojson TEXT,
                    center_lat REAL DEFAULT 30.4278,
                    center_lng REAL DEFAULT -8.8778,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS robot_devices (
                    id TEXT PRIMARY KEY,
                    farm_id TEXT NOT NULL,
                    serial_number TEXT UNIQUE NOT NULL,
                    model TEXT DEFAULT 'SAQYA Rover V1',
                    firmware_version TEXT DEFAULT 'v1.4.2-b',
                    status TEXT DEFAULT 'idle',
                    battery_pct INTEGER DEFAULT 100,
                    solar_charging INTEGER DEFAULT 1,
                    current_lat REAL,
                    current_lng REAL,
                    last_heartbeat DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS soil_telemetry (
                    id TEXT PRIMARY KEY,
                    farm_id TEXT NOT NULL,
                    robot_id TEXT,
                    probe_label TEXT DEFAULT 'Probe-L1',
                    moisture_pct REAL NOT NULL,
                    soil_temp_c REAL DEFAULT 21.4,
                    ambient_temp_c REAL DEFAULT 24.5,
                    depth_level TEXT DEFAULT 'depth_20cm',
                    status TEXT DEFAULT 'optimal',
                    latitude REAL,
                    longitude REAL,
                    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS robot_missions (
                    id TEXT PRIMARY KEY,
                    farm_id TEXT NOT NULL,
                    robot_id TEXT,
                    title TEXT NOT NULL,
                    mission_type TEXT DEFAULT 'soil_scan',
                    status TEXT DEFAULT 'pending',
                    progress_pct INTEGER DEFAULT 0,
                    waypoints_geojson TEXT,
                    started_at DATETIME,
                    completed_at DATETIME,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS pack_subscriptions (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    pack_id TEXT NOT NULL,
                    pack_name TEXT NOT NULL,
                    pack_title TEXT NOT NULL,
                    price_mad REAL NOT NULL,
                    billing_cycle TEXT DEFAULT 'oneTime',
                    customer_name TEXT NOT NULL,
                    farm_name TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    province TEXT NOT NULL,
                    notes TEXT,
                    status TEXT DEFAULT 'pending_confirmation',
                    admin_notes TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    approved_at DATETIME
                );

                CREATE TABLE IF NOT EXISTS farmer_notifications (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    category TEXT DEFAULT 'irrigation',
                    title TEXT NOT NULL,
                    message TEXT NOT NULL,
                    is_read INTEGER DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );
            ");

            // Seed master admin only if SEED_ADMIN_PASSWORD is explicitly provided via environment
            $seedAdminPassword = getenv('SEED_ADMIN_PASSWORD');
            $check = $pdo->query("SELECT COUNT(*) as cnt FROM users WHERE email = 'admin@saqya.ma'")->fetch();
            if (($check['cnt'] ?? 0) == 0 && !empty($seedAdminPassword)) {
                $hash = password_hash($seedAdminPassword, PASSWORD_BCRYPT);
                $stmt = $pdo->prepare("
                    INSERT INTO users (id, email, password_hash, full_name, username, phone, province, farm_name, role, account_status)
                    VALUES ('usr_admin_master', 'admin@saqya.ma', ?, 'مدير منصة سُقيا (Super Admin)', 'admin', '0661234567', 'الرباط (المركز)', 'إدارة المنظومة الفلاحية المركزية', 'admin', 'active')
                ");
                $stmt->execute([$hash]);
            }

            // Seed sample farmer record only if SEED_FARMER_PASSWORD is provided via environment
            $seedFarmerPassword = getenv('SEED_FARMER_PASSWORD');
            $checkFarmer = $pdo->query("SELECT COUNT(*) as cnt FROM users WHERE id = 'usr_ibrahim_souss'")->fetch();
            if (($checkFarmer['cnt'] ?? 0) == 0 && !empty($seedFarmerPassword)) {
                $farmerHash = password_hash($seedFarmerPassword, PASSWORD_BCRYPT);
                $stmtFarmer = $pdo->prepare("
                    INSERT INTO users (id, email, password_hash, full_name, username, phone, province, farm_name, role, account_status)
                    VALUES ('usr_ibrahim_souss', 'ibrahim.soussi@example.ma', ?, 'الحاج إبراهيم السوسي', 'ibrahim_souss', '0661234567', 'سوس ماسة (تارودانت)', 'ضيعة واحة سوس للري بالتنقيط', 'farmer', 'active')
                ");
                $stmtFarmer->execute([$farmerHash]);

                $stmtFarm = $pdo->prepare("
                    INSERT INTO farms (id, user_id, name, province, crop_type, total_area_ha, total_area_sqm, soil_type, irrigation_type, center_lat, center_lng)
                    VALUES ('farm_souss_01', 'usr_ibrahim_souss', 'ضيعة واحة سوس للري بالتنقيط', 'سوس ماسة (تارودانت)', 'طماطم وبواكير', 4.80, 48000.0, 'clay_loam', 'drip', 30.4712, -8.8778)
                ");
                $stmtFarm->execute();

                $stmtRob = $pdo->prepare("
                    INSERT INTO robot_devices (id, farm_id, serial_number, model, status, battery_pct)
                    VALUES ('rob_souss_01', 'farm_souss_01', 'SQY-ROV-2026-001', 'SAQYA Rover Pro V1', 'idle', 94)
                ");
                $stmtRob->execute();

                $stmtTel = $pdo->prepare("
                    INSERT INTO soil_telemetry (id, farm_id, robot_id, probe_label, moisture_pct, soil_temp_c, ambient_temp_c, depth_level, status)
                    VALUES ('tel_001', 'farm_souss_01', 'rob_souss_01', 'قطاع 1 — طماطم', 48.5, 21.2, 23.5, 'depth_20cm', 'optimal')
                ");
                $stmtTel->execute();
            }
        }
    }
}
