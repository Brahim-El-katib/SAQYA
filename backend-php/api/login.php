<?php
// ==========================================================================
// SAQYA — PHP API: Farmer Login & JWT/Bearer Token Auth
// ==========================================================================

require_once __DIR__ . '/../config.php';

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);

if (!$body) {
    sendJson('error', ['message' => 'Invalid JSON input'], 400);
}

$email    = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

if (!$email || !$password) {
    sendJson('error', ['message' => 'Email and password are required'], 422);
}

try {
    $stmt = $pdo->prepare("
        SELECT id, user_uid, email, password_hash, full_name, phone, province, role, is_active
        FROM users
        WHERE email = ?
        LIMIT 1
    ");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        sendJson('error', ['message' => 'Invalid login credentials'], 401);
    }

    if (!$user['is_active']) {
        sendJson('error', ['message' => 'Account is suspended. Please contact support.'], 403);
    }

    // Update last login
    $upd = $pdo->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
    $upd->execute([$user['id']]);

    $token = bin2hex(random_bytes(32));

    sendJson('success', [
        'message' => 'Signed in successfully',
        'user' => [
            'id'        => $user['user_uid'],
            'email'     => $user['email'],
            'full_name' => $user['full_name'],
            'phone'     => $user['phone'],
            'province'  => $user['province'],
            'role'      => $user['role'],
        ],
        'session' => [
            'access_token' => $token,
            'token_type'   => 'Bearer'
        ]
    ]);

} catch (PDOException $e) {
    error_log('SAQYA login error: ' . $e->getMessage());
    sendJson('error', ['message' => 'Login failed. Please try again later.'], 500);
}
