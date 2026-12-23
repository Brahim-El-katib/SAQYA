<?php
// ============================================================================
// SAQYA App 1 — Built-in PHP Router for Local Development
// Run with: php -S localhost:8000 backend/server.php
// ============================================================================

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve static file directly if it exists as a regular file
if ($uri !== '/' && is_file(__DIR__ . $uri)) {
    return false;
}

// Clean route path
$path = trim($uri, '/');

// Route matching for RESTful endpoints
$routes = [
    'api/auth/register'     => __DIR__ . '/api/auth/register.php',
    'api/auth/login'        => __DIR__ . '/api/auth/login.php',
    'api/auth/me'           => __DIR__ . '/api/auth/me.php',
    'api/auth/profile'      => __DIR__ . '/api/auth/profile.php',
    'api/farm'              => __DIR__ . '/api/farm/index.php',
    'api/robot/status'      => __DIR__ . '/api/robot/status.php',
    'api/robot/telemetry'   => __DIR__ . '/api/robot/telemetry.php',
    'api/robot/missions'    => __DIR__ . '/api/robot/missions.php',
    'api/packs'             => __DIR__ . '/api/packs/index.php',
    'api/notifications'     => __DIR__ . '/api/notifications/index.php',
];

if (isset($routes[$path])) {
    require $routes[$path];
    exit();
}

// Root ping endpoint
if ($path === '' || $path === 'api') {
    require_once __DIR__ . '/config/cors.php';
    jsonResponse([
        'name' => 'SAQYA App 1 Backend API',
        'version' => '1.0.0',
        'status' => 'online',
        'ecosystem' => 'Farm IoT, Irrigation & Rover Robotics',
        'endpoints' => array_keys($routes),
    ], 'مرحباً بك في واجهة برمجة تطبيقات سُقيا (App 1 Backend) 🌾');
}

// 404 Not Found
require_once __DIR__ . '/config/cors.php';
jsonError("المسار المطلوب [{$uri}] غير موجود في خادم سُقيا.", 404);
