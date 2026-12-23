<?php
// ============================================================================
// SAQYA App 1 — HTTP Header, CORS & JSON Response Engine
// ============================================================================

// Allow CORS only for explicitly configured origins (env ALLOWED_ORIGINS or local dev defaults)
$allowedOriginsEnv = getenv('ALLOWED_ORIGINS') ?: 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000';
$allowedOrigins = array_filter(array_map('trim', explode(',', $allowedOriginsEnv)));
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

if ($requestOrigin !== '' && in_array($requestOrigin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$requestOrigin}");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
header('Access-Control-Max-Age: 86400');
header('Content-Type: application/json; charset=UTF-8');

// Immediately respond to preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Return JSON Success Response
 */
function jsonResponse(mixed $data = null, string $message = '', int $statusCode = 200): void {
    http_response_code($statusCode);
    echo json_encode([
        'success' => true,
        'message' => $message,
        'data' => $data,
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

/**
 * Return JSON Error Response
 */
function jsonError(string $error, int $statusCode = 400, array $extra = []): void {
    http_response_code($statusCode);
    echo json_encode(array_merge([
        'success' => false,
        'error' => $error,
    ], $extra), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

/**
 * Read and decode incoming JSON request body
 */
function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (empty($raw)) {
        return $_POST;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

/**
 * Helper to generate unique secure identifiers
 */
function generateId(string $prefix = 'id'): string {
    return $prefix . '_' . bin2hex(random_bytes(8));
}
