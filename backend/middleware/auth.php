<?php
// ============================================================================
// SAQYA App 1 — Authentication Guard & Middleware
// Token Verification, Session Management & Active Farmer Resolution
// ============================================================================

require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/config/cors.php';

class AuthMiddleware {
    /**
     * Get bearer token from HTTP Authorization header
     */
    public static function getBearerToken(): ?string {
        $headers = null;
        if (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER['Authorization']);
        } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
        } elseif (function_exists('apache_request_headers')) {
            $requestHeaders = apache_request_headers();
            if (isset($requestHeaders['Authorization'])) {
                $headers = trim($requestHeaders['Authorization']);
            }
        }

        if (!empty($headers) && preg_match('/Bearer\s(\S+)/i', $headers, $matches)) {
            return $matches[1];
        }

        return null;
    }

    /**
     * Authenticate and return the active user or null
     */
    public static function optionalAuth(): ?array {
        $token = self::getBearerToken();
        if (!$token) {
            return null;
        }

        try {
            $pdo = Database::getConnection();
            $stmt = $pdo->prepare("
                SELECT u.id, u.email, u.full_name, u.username, u.phone, u.province, u.farm_name, u.role, u.account_status, u.bio, u.avatar_url, u.created_at
                FROM auth_tokens t
                JOIN users u ON t.user_id = u.id
                WHERE t.token = ? AND t.expires_at > CURRENT_TIMESTAMP AND u.account_status = 'active'
                LIMIT 1
            ");
            $stmt->execute([$token]);
            $user = $stmt->fetch();
            return $user ?: null;
        } catch (Exception $e) {
            return null;
        }
    }

    /**
     * Require authentication; terminates request with 401 Unauthorized if invalid
     */
    public static function requireAuth(): array {
        $user = self::optionalAuth();
        if (!$user) {
            jsonError('غير مصرح لك بالدخول، يرجى تسجيل الدخول أولاً.', 401);
        }
        return $user;
    }

    /**
     * Require platform administrator privileges
     */
    public static function requireAdmin(): array {
        $user = self::requireAuth();
        if (($user['role'] ?? '') !== 'admin') {
            jsonError('عذراً، هذه الصلاحية مخصصة لإدارة المنظومة فقط.', 403);
        }
        return $user;
    }
}
