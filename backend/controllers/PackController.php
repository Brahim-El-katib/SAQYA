<?php
// ============================================================================
// SAQYA App 1 — Pack Subscriptions Controller (طلبات الباقات والاشتراكات)
// Farmer requests for DIY, Pro Field Tech, and VIP Support Packs
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';
require_once dirname(__DIR__) . '/middleware/auth.php';

class PackController {
    /**
     * List Authenticated Farmer's Pack Subscriptions
     */
    public static function listSubscriptions(array $user): void {
        $pdo = Database::getConnection();

        // If admin, can view all subscriptions; if farmer, only their own
        if (($user['role'] ?? '') === 'admin') {
            $stmt = $pdo->query("SELECT * FROM pack_subscriptions ORDER BY created_at DESC");
            $subs = $stmt->fetchAll();
        } else {
            $stmt = $pdo->prepare("SELECT * FROM pack_subscriptions WHERE user_id = ? ORDER BY created_at DESC");
            $stmt->execute([$user['id']]);
            $subs = $stmt->fetchAll();
        }

        jsonResponse($subs);
    }

    /**
     * Submit a New Pack Subscription Request
     */
    public static function createSubscription(array $user, array $data): void {
        $packId = trim($data['packId'] ?? $data['pack_id'] ?? '');
        $packName = trim($data['packName'] ?? $data['pack_name'] ?? '');
        $packTitle = trim($data['packTitle'] ?? $data['pack_title'] ?? 'طلب باقة سُقيا');
        $price = floatval($data['price'] ?? $data['price_mad'] ?? 0);
        $billingCycle = trim($data['billingCycle'] ?? $data['billing_cycle'] ?? 'oneTime');
        $customerName = trim($data['customerName'] ?? $data['customer_name'] ?? $user['full_name']);
        $farmName = trim($data['farmName'] ?? $data['farm_name'] ?? $user['farm_name'] ?? 'ضيعة فلاحية');
        $phone = trim($data['phone'] ?? $user['phone'] ?? '');
        $province = trim($data['province'] ?? $user['province'] ?? 'المغرب');
        $notes = trim($data['notes'] ?? '');

        if (empty($packId) || empty($phone)) {
            jsonError('يرجى اختيار الباقة وتحديد رقم الهاتف للتواصل.');
        }

        // Standard Pack Pricing fallback if price not passed
        if ($price <= 0) {
            $priceMap = [
                'diy' => 2900.00,
                'pro' => 4900.00,
                'vip' => 7900.00,
            ];
            $price = $priceMap[$packId] ?? 2900.00;
        }

        if (empty($packName)) {
            $nameMap = [
                'diy' => 'باقة الاستقلالية الذاتية — DIY',
                'pro' => 'الباقة الاحترافية — تقني ميداني',
                'vip' => 'باقة المواكبة الشاملة — دقة دقة',
            ];
            $packName = $nameMap[$packId] ?? 'باقة سُقيا الذكية';
        }

        $pdo = Database::getConnection();
        $subId = 'SUB_' . strtoupper(bin2hex(random_bytes(4)));

        $stmt = $pdo->prepare("
            INSERT INTO pack_subscriptions (
                id, user_id, pack_id, pack_name, pack_title, price_mad,
                billing_cycle, customer_name, farm_name, phone, province, notes, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_confirmation')
        ");
        $stmt->execute([
            $subId, $user['id'], $packId, $packName, $packTitle, $price,
            $billingCycle, $customerName, $farmName, $phone, $province, $notes
        ]);

        // Create an alert notification for the farmer
        $notifId = generateId('notif');
        $stmtNotif = $pdo->prepare("
            INSERT INTO farmer_notifications (id, user_id, category, title, message)
            VALUES (?, ?, 'order', ?, ?)
        ");
        $stmtNotif->execute([
            $notifId,
            $user['id'],
            "تم تسجيل طلبك في [{$packName}] بنجاح! 📦",
            "سيتواصل معك فريق سُقيا التقني على الرقم {$phone} لتأكيد موعد المعاينة والتركيب الميداني."
        ]);

        jsonResponse([
            'id' => $subId,
            'pack_name' => $packName,
            'price_mad' => $price,
            'status' => 'pending_confirmation',
        ], 'تم إرسال طلب اشتراكك بنجاح! سيتواصل معك فريقنا قريباً.');
    }

    /**
     * Admin: Approve Pack Subscription
     */
    public static function adminApprove(string $subId, string $adminNotes = ''): void {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            UPDATE pack_subscriptions
            SET status = 'approved', admin_notes = ?, approved_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmt->execute([$adminNotes, $subId]);

        jsonResponse(['id' => $subId, 'status' => 'approved'], 'تمت المصادقة على طلب الباقة بنجاح.');
    }
}
