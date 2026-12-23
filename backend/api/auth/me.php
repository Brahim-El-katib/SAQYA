<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/AuthController.php';

$user = AuthMiddleware::requireAuth();
AuthController::me($user);
