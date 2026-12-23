<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/NotificationController.php';

$user = AuthMiddleware::requireAuth();

if ($_SERVER['REQUEST_METHOD'] === 'PUT' || $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = getJsonInput();
    if (!empty($input['id'])) {
        NotificationController::markAsRead($user, (string)$input['id']);
    } else {
        NotificationController::markAllAsRead($user);
    }
} else {
    NotificationController::listNotifications($user);
}
