<?php
// ============================================================================
// SAQYA App 1 — Farmer Notifications Controller (إشعارات الفلاح)
// Real-time alerts for soil moisture, robot telemetry, weather & pack status
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';
require_once dirname(__DIR__) . '/middleware/auth.php';

class NotificationController {
    /**
     * List Authenticated Farmer's Notifications
     */
    public static function listNotifications(array $user): void {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            SELECT * FROM farmer_notifications
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 30
        ");
        $stmt->execute([$user['id']]);
        $notifs = $stmt->fetchAll();

        // Count unread
        $unreadCount = 0;
        foreach ($notifs as $n) {
            if (!$n['is_read']) {
                $unreadCount++;
            }
        }

        jsonResponse([
            'notifications' => $notifs,
            'unreadCount' => $unreadCount,
        ]);
    }

    /**
     * Mark a Notification as Read
     */
    public static function markAsRead(array $user, string $notifId): void {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            UPDATE farmer_notifications
            SET is_read = 1
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute([$notifId, $user['id']]);

        jsonResponse(['success' => true]);
    }

    /**
     * Mark All as Read
     */
    public static function markAllAsRead(array $user): void {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("
            UPDATE farmer_notifications
            SET is_read = 1
            WHERE user_id = ?
        ");
        $stmt->execute([$user['id']]);

        jsonResponse(['success' => true]);
    }
}
