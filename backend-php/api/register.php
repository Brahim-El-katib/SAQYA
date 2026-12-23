<?php
// ==========================================================================
// SAQYA — PHP API: Register New Farmer
// ==========================================================================

require_once __DIR__ . '/../config.php';

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);

if (!$body) {
    sendJson('error', ['message' => 'Invalid JSON input'], 400);
}

$email    = trim($body['email'] ?? '');
$password = $body['password'] ?? '';
$fullName = trim($body['fullName'] ?? '');
$phone    = trim($body['phone'] ?? '');
$province = trim($body['province'] ?? '');

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendJson('error', ['message' => 'Valid email address is required'], 422);
}

if (!$password || strlen($password) < 8) {
    sendJson('error', ['message' => 'Password must be at least 8 characters'], 422);
}

if (!$fullName) {
    sendJson('error', ['message' => 'Full name is required'], 422);
}

try {
    // Check duplicate
    $check = $pdo->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $check->execute([$email]);
    if ($check->fetch()) {
        sendJson('error', ['message' => 'This email address is already registered'], 409);
    }

    $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
    $uid  = 'farmer_' . bin2hex(random_bytes(10));

    $stmt = $pdo->prepare("
        INSERT INTO users (user_uid, email, password_hash, full_name, phone, province)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([$uid, $email, $hash, $fullName, $phone, $province]);
    $userId = $pdo->lastInsertId();

    $token = bin2hex(random_bytes(32));

    sendJson('success', [
        'message' => 'Farmer registered successfully',
        'user' => [
            'id'        => $uid,
            'email'     => $email,
            'full_name' => $fullName,
            'phone'     => $phone,
            'province'  => $province,
            'role'      => 'farmer',
        ],
        'session' => [
            'access_token' => $token,
            'token_type'   => 'Bearer'
        ]
    ], 201);

} catch (PDOException $e) {
    error_log('SAQYA register error: ' . $e->getMessage());
    sendJson('error', ['message' => 'Registration failed. Please try again later.'], 500);
}
