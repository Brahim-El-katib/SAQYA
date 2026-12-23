-- ============================================================================
-- SAQYA App 1 — Authentic Moroccan Agricultural Seed Data
-- Regions: Souss-Massa, Berkane (Oriental), Tadla-Azilal, Gharb (Sidi Kacem)
-- Real Moroccan farmers, field parcels, robot telemetry, missions & pack requests
-- ============================================================================

USE `saqya_db`;

-- 1. Insert Initial Farmers & Master Admin
-- IMPORTANT: Replace each <REPLACE_WITH_BCRYPT_HASH> placeholder before importing!
-- Generate strong bcrypt hashes locally using:
--   php -r "echo password_hash('YourStrongPassword', PASSWORD_BCRYPT) . PHP_EOL;"
INSERT INTO `users` (`id`, `email`, `password_hash`, `full_name`, `username`, `phone`, `province`, `farm_name`, `role`, `account_status`, `bio`) VALUES
('usr_admin_master', 'admin@saqya.ma', '<REPLACE_WITH_BCRYPT_HASH>', 'مدير منصة سُقيا (Super Admin)', 'admin', '0600000001', 'الرباط (المركز)', 'إدارة المنظومة الفلاحية المركزية', 'admin', 'active', 'المسؤول الإداري العام عن منظومة سُقيا والعتاد الذكي.'),
('usr_ibrahim_souss', 'ibrahim.soussi@example.ma', '<REPLACE_WITH_BCRYPT_HASH>', 'الحاج إبراهيم السوسي', 'ibrahim_souss', '0600000002', 'سوس ماسة (تارودانت)', 'ضيعة واحة سوس للري بالتنقيط', 'farmer', 'active', 'فلاح ومسير ضيعة بواكير وطماطم تحت البيوت المغطاة بتارودانت.'),
('usr_omar_souss', 'omar.ouassou@example.ma', '<REPLACE_WITH_BCRYPT_HASH>', 'عمر أوعسو', 'omar_souss', '0600000003', 'سوس ماسة (هوارة)', 'ضيعة أوعسو الفلاحية — هوارة', 'farmer', 'active', 'فلاحة الخضروات والحوامض بمنطقة أولاد تايمة وسوس.'),
('usr_driss_berkane', 'driss.bennani@example.ma', '<REPLACE_WITH_BCRYPT_HASH>', 'الحاج إدريس بناني', 'driss_atlas', '0600000004', 'الجهة الشرقية (بركان)', 'تعاونية بركان للحوامض', 'farmer', 'active', 'إنتاج وتصدير الكليمونتين وبرتقال النفال بملوية.'),
('usr_tazi_agri', 'mohamed.tazi@example.ma', '<REPLACE_WITH_BCRYPT_HASH>', 'محمد التازي', 'tazi_agri', '0600000005', 'الغرب (سيدي قاسم)', 'ضيعة التازي للحبوب والزيتون', 'farmer', 'active', 'زراعة الحبوب المسقية وأشجار الزيتون المكثف بسهل الغرب.')
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

-- 2. Insert Farm Entities for App 1
INSERT INTO `farms` (`id`, `user_id`, `name`, `province`, `crop_type`, `total_area_ha`, `total_area_sqm`, `soil_type`, `irrigation_type`, `center_lat`, `center_lng`, `boundaries_geojson`) VALUES
('farm_souss_01', 'usr_ibrahim_souss', 'ضيعة واحة سوس للري بالتنقيط', 'سوس ماسة (تارودانت)', 'طماطم وبواكير تحت الدفيئة', 4.80, 48000.00, 'clay_loam', 'drip', 30.4712000, -8.8778000, '{"type":"Polygon","coordinates":[[[-8.8795,30.4725],[-8.8760,30.4728],[-8.8755,30.4700],[-8.8790,30.4697],[-8.8795,30.4725]]]}'),
('farm_souss_02', 'usr_omar_souss', 'ضيعة أوعسو الفلاحية — هوارة', 'سوس ماسة (هوارة)', 'حوامض كليمونتين', 6.20, 62000.00, 'sandy_loam', 'drip', 30.4215000, -8.9950000, '{"type":"Polygon","coordinates":[[[-8.9960,30.4225],[-8.9930,30.4228],[-8.9925,30.4200],[-8.9955,30.4197],[-8.9960,30.4225]]]}'),
('farm_berkane_01', 'usr_driss_berkane', 'تعاونية بركان للحوامض', 'الجهة الشرقية (بركان)', 'كليمونتين ملوية معتمد IGP', 7.80, 78000.00, 'clay_loam', 'drip', 34.9200000, -2.3200000, '{"type":"Polygon","coordinates":[[[-2.3220,34.9215],[-2.3180,34.9220],[-2.3175,34.9185],[-2.3215,34.9180],[-2.3220,34.9215]]]}'),
('farm_tazi_01', 'usr_tazi_agri', 'ضيعة التازي للحبوب والزيتون', 'الغرب (سيدي قاسم)', 'زيتون بيشولين وحبوب', 12.00, 120000.00, 'clay_loam', 'drip', 34.2250000, -5.7050000, '{"type":"Polygon","coordinates":[[[-5.7080,34.2270],[-5.7020,34.2275],[-5.7015,34.2230],[-5.7075,34.2225],[-5.7080,34.2270]]]}')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- 3. Insert Robot Devices
INSERT INTO `robot_devices` (`id`, `farm_id`, `serial_number`, `model`, `firmware_version`, `status`, `battery_pct`, `solar_charging`, `current_lat`, `current_lng`) VALUES
('rob_souss_01', 'farm_souss_01', 'SQY-ROV-2026-001', 'SAQYA Rover Pro V1', 'v1.4.2-b', 'idle', 92, 1, 30.4715000, -8.8780000),
('rob_souss_02', 'farm_souss_02', 'SQY-ROV-2026-002', 'SAQYA Rover V1', 'v1.4.2-b', 'measuring', 84, 1, 30.4218000, -8.9945000),
('rob_berkane_01', 'farm_berkane_01', 'SQY-ROV-2026-003', 'SAQYA Rover Pro V1', 'v1.4.2-b', 'idle', 98, 1, 34.9205000, -2.3195000)
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

-- 4. Insert Soil Moisture Telemetry Readings
INSERT INTO `soil_telemetry` (`id`, `farm_id`, `robot_id`, `probe_label`, `moisture_pct`, `soil_temp_c`, `ambient_temp_c`, `depth_level`, `status`, `latitude`, `longitude`, `recorded_at`) VALUES
('tel_001', 'farm_souss_01', 'rob_souss_01', 'قطاع 1 — طماطم', 48.50, 21.2, 23.5, 'depth_20cm', 'optimal', 30.4715, -8.8780, DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
('tel_002', 'farm_souss_01', 'rob_souss_01', 'قطاع 2 — دفيئة شرقية', 47.10, 21.8, 24.0, 'depth_20cm', 'optimal', 30.4718, -8.8775, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),
('tel_003', 'farm_souss_02', 'rob_souss_02', 'قطاع A — كليمونتين', 44.00, 22.0, 25.1, 'depth_30cm', 'optimal', 30.4218, -8.9945, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('tel_004', 'farm_berkane_01', 'rob_berkane_01', 'حقل الملوية 1', 49.20, 19.5, 21.0, 'depth_20cm', 'optimal', 34.9205, -2.3195, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('tel_005', 'farm_tazi_01', NULL, 'مستشعر زيتون ثابت L1', 22.50, 23.4, 26.0, 'depth_20cm', 'urgent', 34.2255, -5.7045, DATE_SUB(NOW(), INTERVAL 3 HOUR))
ON DUPLICATE KEY UPDATE `moisture_pct` = VALUES(`moisture_pct`);

-- 5. Insert Robot Missions
INSERT INTO `robot_missions` (`id`, `farm_id`, `robot_id`, `title`, `mission_type`, `status`, `progress_pct`, `started_at`, `completed_at`) VALUES
('mis_001', 'farm_souss_01', 'rob_souss_01', 'مسح الرطوبة الصباحي — القطاع الأوسط', 'soil_scan', 'completed', 100, DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('mis_002', 'farm_souss_02', 'rob_souss_02', 'فحص شبكة التنقيط والمجسات الهيدرولوجية', 'soil_scan', 'in_progress', 65, DATE_SUB(NOW(), INTERVAL 30 MINUTE), NULL),
('mis_003', 'farm_berkane_01', 'rob_berkane_01', 'دورية مراقبة رطوبة أشجار الكليمونتين', 'soil_scan', 'pending', 0, NULL, NULL)
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

-- 6. Insert App 1 Pack Subscriptions
INSERT INTO `pack_subscriptions` (`id`, `user_id`, `pack_id`, `pack_name`, `pack_title`, `price_mad`, `billing_cycle`, `customer_name`, `farm_name`, `phone`, `province`, `notes`, `status`, `admin_notes`, `approved_at`) VALUES
('SUB_01_PRO', 'usr_omar_souss', 'pro', 'الباقة الاحترافية — تقني ميداني', 'طلب تركيب عتاد الروبوت ومستشعرات الرطوبة', 4900.00, 'oneTime', 'عمر أوعسو', 'ضيعة أوعسو الفلاحية (هوارة)', '0662345678', 'سوس ماسة (هوارة)', 'أحتاج تقني للمعاينة الميدانية وبرمجة صمامات الري الذكي.', 'pending_confirmation', NULL, NULL),
('SUB_02_VIP', 'usr_tazi_agri', 'vip', 'باقة المواكبة الشاملة — دقة دقة', 'اشتراك سنوي ومواكبة زراعية وهيدرولوجية', 7900.00, 'annual', 'محمد التازي', 'ضيعة التازي للحبوب والزيتون', '0664567890', 'الغرب (سيدي قاسم)', 'مزرعة 12 هكتار زيتون، نحتاج برمجة روبوت المسح ومحطة طقس زراعي متصلة.', 'pending_confirmation', NULL, NULL),
('SUB_03_DIY', 'usr_driss_berkane', 'diy', 'باقة الاستقلالية الذاتية — DIY', 'شراء كيت الروبوت المفتوح المصدر', 2900.00, 'oneTime', 'الحاج إدريس بناني', 'تعاونية بركان للحوامض', '0663456789', 'الجهة الشرقية (بركان)', 'تم استلام كيت العتاد وبرمجة المتحكم بنجاح.', 'approved', 'تم التحقق من التركيب والتشغيل بنجاح ميدانياً.', NOW())
ON DUPLICATE KEY UPDATE `status` = VALUES(`status`);

-- 7. Insert Notifications
INSERT INTO `farmer_notifications` (`id`, `user_id`, `category`, `title`, `message`, `is_read`, `created_at`) VALUES
('notif_001', 'usr_ibrahim_souss', 'robot', 'اكتمال فحص الرطوبة الصباحي ✅', 'أكمل روبوت سُقيا فحص القطاع 1 بنجاح. متوسط رطوبة التربة 48.5% (حالة ممتازة).', 0, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('notif_002', 'usr_ibrahim_souss', 'irrigation', 'توصية السقي الذكي اليوم 💧', 'نظراً لدرجة الحرارة المتوقعة (26°C)، ينصح ببدء الري بالتنقيط لمدة 35 دقيقة ابتداءً من الساعة 18:00.', 0, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('notif_003', 'usr_tazi_agri', 'irrigation', 'تنبيه: انخفاض مستوى الرطوبة (22.5%) ⚠️', 'أشجار الزيتون بالقطاع الشرقي تحتاج دورة سقي مستعجلة لتعويض الفاقد الهيدرولوجي.', 0, DATE_SUB(NOW(), INTERVAL 1 HOUR))
ON DUPLICATE KEY UPDATE `title` = VALUES(`title`);
