<?php
// ============================================================================
// SAQYA App 1 — Auth Controller (حسابات الفلاحين والمصادقة)
// Registration, Login, Profile Updates, Bcrypt Hashing & Secure Tokens
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';
require_once dirname(__DIR__) . '/middleware/auth.php';

class AuthController {
    /**
     * Farmer Sign Up (تسجيل حساب فلاح جديد)
     */
    public static function register(array $data): void {
        $email = strtolower(trim($data['email'] ?? ''));
        $password = (string)($data['password'] ?? '');
        $fullName = trim($data['fullName'] ?? $data['full_name'] ?? '');
        $phone = trim($data['phone'] ?? '');
        $province = trim($data['province'] ?? 'المغرب');
        $farmName = trim($data['farmName'] ?? $data['farm_name'] ?? 'ضيعة فلاحية');
        $username = strtolower(trim($data['username'] ?? ''));

        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonError('البريد الإلكتروني غير صالح.');
        }

        if (strlen($password) < 8) {
            jsonError('كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.');
        }

        if (empty($fullName)) {
            jsonError('يرجى إدخال الاسم الكامل.');
        }

        if (empty($username)) {
            $baseUser = explode('@', $email)[0];
            $username = preg_replace('/[^a-z0-9_]/', '', $baseUser) . '_' . rand(10, 99);
        }

        $pdo = Database::getConnection();

        // Check if email or username already taken
        $stmtCheck = $pdo->prepare("SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1");
        $stmtCheck->execute([$email, $username]);
        if ($stmtCheck->fetch()) {
            jsonError('البريد الإلكتروني أو اسم المستخدم مسجل مسبقاً.');
        }

        $userId = generateId('usr');
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);

        // Never allow self-registration to assign admin privileges
        $role = 'farmer';

        $stmtInsert = $pdo->prepare("
            INSERT INTO users (id, email, password_hash, full_name, username, phone, province, farm_name, role, account_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
        ");
        $stmtInsert->execute([$userId, $email, $passwordHash, $fullName, $username, $phone, $province, $farmName, $role]);

        // Auto-create initial default farm for the farmer
        $farmId = generateId('farm');
        $stmtFarm = $pdo->prepare("
            INSERT INTO farms (id, user_id, name, province, crop_type, total_area_ha, total_area_sqm)
            VALUES (?, ?, ?, ?, 'محصول متنوع', 1.0, 10000.0)
        ");
        $stmtFarm->execute([$farmId, $userId, $farmName, $province]);

        // Issue auth token
        $token = bin2hex(random_bytes(32));
        $tokenId = generateId('tok');
        $expiresAt = date('Y-m-d H:i:s', time() + (30 * 86400)); // 30 days

        $stmtTok = $pdo->prepare("
            INSERT INTO auth_tokens (id, user_id, token, expires_at)
            VALUES (?, ?, ?, ?)
        ");
        $stmtTok->execute([$tokenId, $userId, $token, $expiresAt]);

        jsonResponse([
            'token' => $token,
            'user' => [
                'id' => $userId,
                'email' => $email,
                'full_name' => $fullName,
                'username' => $username,
                'phone' => $phone,
                'province' => $province,
                'farm_name' => $farmName,
                'role' => $role,
            ],
            'farmId' => $farmId,
        ], 'تم إنشاء الحساب بنجاح! مرحباً بك في سُقيا 🌿', 201);
    }

    /**
     * Farmer Login (تسجيل الدخول)
     */
    public static function login(array $data): void {
        $loginId = trim($data['email'] ?? $data['username'] ?? '');
        $password = (string)($data['password'] ?? '');

        if (empty($loginId) || empty($password)) {
            jsonError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
        }

        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            SELECT * FROM users
            WHERE (email = ? OR username = ?) AND account_status != 'deactivated'
            LIMIT 1
        ");
        $stmt->execute([strtolower($loginId), strtolower($loginId)]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            jsonError('البريد الإلكتروني أو كلمة المرور غير صحيحة.', 401);
        }

        if ($user['account_status'] === 'suspended') {
            jsonError('تم تجميد هذا الحساب مؤقتاً، يرجى التواصل مع إدارة سُقيا.', 403);
        }

        // Issue new auth token
        $token = bin2hex(random_bytes(32));
        $tokenId = generateId('tok');
        $expiresAt = date('Y-m-d H:i:s', time() + (30 * 86400));

        $stmtTok = $pdo->prepare("
            INSERT INTO auth_tokens (id, user_id, token, expires_at)
            VALUES (?, ?, ?, ?)
        ");
        $stmtTok->execute([$tokenId, $user['id'], $token, $expiresAt]);

        unset($user['password_hash']);

        jsonResponse([
            'token' => $token,
            'user' => $user,
        ], 'تم تسجيل الدخول بنجاح! أهلاً بك.');
    }

    /**
     * Get Current Authenticated Farmer Profile
     */
    public static function me(array $user): void {
        $pdo = Database::getConnection();

        // Get user's primary farm
        $stmtFarm = $pdo->prepare("SELECT * FROM farms WHERE user_id = ? ORDER BY created_at ASC LIMIT 1");
        $stmtFarm->execute([$user['id']]);
        $farm = $stmtFarm->fetch() ?: null;

        jsonResponse([
            'user' => $user,
            'farm' => $farm,
        ]);
    }

    /**
     * Update Profile Info
     */
    public static function updateProfile(array $user, array $data): void {
        $fullName = trim($data['fullName'] ?? $data['full_name'] ?? $user['full_name']);
        $phone = trim($data['phone'] ?? $user['phone']);
        $province = trim($data['province'] ?? $user['province']);
        $farmName = trim($data['farmName'] ?? $data['farm_name'] ?? $user['farm_name']);
        $bio = trim($data['bio'] ?? ($user['bio'] ?? ''));

        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            UPDATE users
            SET full_name = ?, phone = ?, province = ?, farm_name = ?, bio = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmt->execute([$fullName, $phone, $province, $farmName, $bio, $user['id']]);

        // Also update farm name in farms table
        $stmtFarm = $pdo->prepare("UPDATE farms SET name = ?, province = ? WHERE user_id = ?");
        $stmtFarm->execute([$farmName, $province, $user['id']]);

        jsonResponse([
            'full_name' => $fullName,
            'phone' => $phone,
            'province' => $province,
            'farm_name' => $farmName,
            'bio' => $bio,
        ], 'تم تحديث البيانات بنجاح.');
    }
}
