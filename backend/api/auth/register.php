<?php
require_once dirname(__DIR__, 2) . '/config/cors.php';
require_once dirname(__DIR__, 2) . '/controllers/AuthController.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('طريقة الطلب غير مسموح بها. يرجى استخدام POST.', 405);
}

$input = getJsonInput();
AuthController::register($input);
