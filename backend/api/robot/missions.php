<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/RobotController.php';

$user = AuthMiddleware::requireAuth();
RobotController::getMissions($user);
