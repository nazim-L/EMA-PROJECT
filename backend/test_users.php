<?php
// Quick test - check which users can login
$baseUrl = 'http://127.0.0.1:8000/api/v1';

$users = [
    'centretst@gmail.com',
    'centresrtst@gmail.com',
    'unitetst@gmail.com',
    'zonetst@gmail.com',
    'dgtst@gmail.com',
];

foreach ($users as $email) {
    $ch = curl_init("$baseUrl/login");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(['email' => $email, 'password' => 'password']));
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json', 'Accept: application/json']);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $response = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $data = json_decode($response, true);
    $status = ($code === 200 && isset($data['access_token'])) ? 'OK' : "FAIL($code)";
    $role = $data['user']['role']['slug'] ?? 'N/A';
    echo "$email => $status (role: $role)\n";
}
