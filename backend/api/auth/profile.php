<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/AuthController.php';

$user = AuthMiddleware::requireAuth();

if ($_SERVER['REQUEST_METHOD'] === 'PUT' || $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = getJsonInput();
    AuthController::updateProfile($user, $input);
} else {
    AuthController::me($user);
}
