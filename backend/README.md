# 🌾 SAQYA — App 1 PHP & MySQL Backend Engine
### لوحة التحكم وخادم المنظومة الفلاحية (IoT, Smart Irrigation & Rover Robotics)

هذا الدليل يشرح كيفية تشغيل واستخدام قاعدة البيانات والخادم الخلفي المبني بـ **PHP & SQL (MySQL / MariaDB)** المخصص لتطبيق الفلاحين والضيعة (App 1).

---

## 📁 هيكلة المشروع (Architecture)

```
backend/
├── config/
│   ├── database.php          # اتصال PDO يدعم MySQL مع التحويل التلقائي لـ SQLite في حالة عدم وجود خادم MySQL
│   └── cors.php              # إدارة Headers و CORS و Preflight و JSON Response
├── database/
│   ├── schema.sql            # بنية الجداول مع الفهارس والعلاقات (MySQL / MariaDB)
│   └── seed.sql              # نموذج بيانات أولية (تحتاج وضع Bcrypt Hash آمن قبل الاستيراد)
├── middleware/
│   └── auth.php              # التحقق من Bearer Tokens وحماية المسارات
├── controllers/
│   ├── AuthController.php    # تسجيل الحساب، الدخول، وتشفير كلمات المرور (Bcrypt)
│   ├── FarmController.php    # إدارة الضيعة، رسم حدود الأرض (GeoJSON)، وحساب المساحة
│   ├── RobotController.php   # حالة الروبوت، نسبة البطارية، وتيليمتري رطوبة التربة
│   ├── PackController.php    # طلبات باقات سُقيا (DIY, Pro, VIP)
│   └── NotificationController.php # نظام الإشعارات والتنبيهات الهيدرولوجية
├── api/                      # مسارات الـ REST API المباشرة
│   ├── auth/ (register.php, login.php, me.php, profile.php)
│   ├── farm/ (index.php)
│   ├── robot/ (status.php, telemetry.php, missions.php)
│   ├── packs/ (index.php)
│   └── notifications/ (index.php)
├── server.php                # موجه الخادم المحلي (Built-in Development Server)
└── README.md
```

---

## 🚀 تشغيل الخادم الخلفي (2 طرق سهلة)

### الطريقة الأولى: عبر أمر PHP السريع (الأسهل، بدون أي برامج إضافية)
افتح الـ Terminal في مجلد المشروع وشغّل الأمر التالي:

```bash
php -S localhost:8000 backend/server.php
```

الخادم سيعمل فوراً على الرابط: `http://localhost:8000` وسيقوم تلقائياً بإنشاء قاعدة البيانات والبيانات الأولية.

---

### الطريقة الثانية: عبر XAMPP (Apache & MySQL)
1. افتح **XAMPP Control Panel** وشغل **Apache** و **MySQL**.
2. افتح **phpMyAdmin** في متصفحك: `http://localhost/phpmyadmin`.
3. أنشئ قاعدة بيانات جديدة باسم: `saqya_db` بترميز `utf8mb4_unicode_ci`.
4. اضغط على تبويب **Import** واستورد الملف:
   `backend/database/schema.sql`
5. ثم استورد ملف البيانات الأولية:
   `backend/database/seed.sql`

---

## 🔐 إعداد الحسابات الأولية والأمان

تم إزالة جميع كلمات المرور الثابتة من الكود لأسباب أمنية. لإنشاء حساب المدير أو فلاح تجريبي محلياً، اضبط متغيرات البيئة التالية قبل تشغيل الخادم:

```bash
export SEED_ADMIN_PASSWORD="your-strong-admin-password"
export SEED_FARMER_PASSWORD="your-strong-farmer-password"
export ALLOWED_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"
php -S localhost:8000 backend/server.php
```

> لا تقم أبداً برفع ملف `saqya.sqlite` أو ملفات `.env` أو أي كلمات مرور حقيقية إلى GitHub.

---

## 📡 مسارات واجهة البرمجة (REST API Endpoints)

كل المسارات المحمية تتطلب إرسال الرمز في الهيدر:
`Authorization: Bearer <token>`

### 1. المصادقة والحسابات (Authentication)
- `POST /api/auth/register` — إنشاء حساب فلاح جديد
- `POST /api/auth/login` — تسجيل الدخول والحصول على Token
- `GET /api/auth/me` — استرجاع بيانات المستخدم الحالي والضيعة
- `PUT /api/auth/profile` — تعديل بيانات الفلاح

### 2. الضيعة ورسم الأرض (Farm & Parcels)
- `GET /api/farm` — استرجاع معطيات الضيعة وحدود الأرض
- `POST /api/farm` — حفظ أو تعديل إحداثيات ورسم الأرض ومصادر المياه

### 3. الروبوت والتيليميتري (Robot & Soil IoT)
- `GET /api/robot/status` — حالة الروبوت والبطارية وآخر فحص
- `GET /api/robot/telemetry` — سجل قياسات رطوبة التربة والمستشعرات
- `POST /api/robot/telemetry` — تسجيل قراءة جديدة
- `GET /api/robot/missions` — مهام المسح الميداني للروبوت

### 4. باقات سُقيا (Pack Subscriptions)
- `GET /api/packs` — عرض طلبات الباقات
- `POST /api/packs` — إرسال طلب اشتراك جديد (DIY / Pro / VIP)

### 5. الإشعارات (Notifications)
- `GET /api/notifications` — استعراض التنبيهات
- `PUT /api/notifications` — تحديد الإشعار كمقروء
