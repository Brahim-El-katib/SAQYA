<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/FarmController.php';

$user = AuthMiddleware::requireAuth();

if ($_SERVER['REQUEST_METHOD'] === 'POST' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    $input = getJsonInput();
    FarmController::saveFarm($user, $input);
} else {
    FarmController::getFarm($user);
}
