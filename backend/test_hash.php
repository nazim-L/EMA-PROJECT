<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$email = 'unitetst@gmail.com';
$password = 'password';

$user = \App\Models\User::where('email', $email)->first();
if (!$user) {
    echo "User not found!\n";
    exit;
}

echo "User found: " . $user->name . "\n";
echo "Hash in DB: " . $user->password . "\n";

$check = \Illuminate\Support\Facades\Hash::check($password, $user->password);
echo "Hash check: " . ($check ? 'SUCCESS' : 'FAILED') . "\n";

// check admin
$admin = \App\Models\User::where('email', 'admin@ona.dz')->first();
if ($admin) {
    echo "Admin check: " . (\Illuminate\Support\Facades\Hash::check('admin123', $admin->password) ? 'SUCCESS' : 'FAILED') . "\n";
}
