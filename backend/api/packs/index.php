<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/middleware/auth.php';
require_once dirname(__DIR__, 2) . '/controllers/PackController.php';

$user = AuthMiddleware::requireAuth();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = getJsonInput();
    PackController::createSubscription($user, $input);
} else {
    PackController::listSubscriptions($user);
}
