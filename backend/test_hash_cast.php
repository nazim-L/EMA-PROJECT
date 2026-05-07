<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = new \App\Models\User();
$user->password = 'password';

echo "Plain text assignment string: " . $user->password . "\n";
echo "Hash Check: " . (\Illuminate\Support\Facades\Hash::check('password', $user->password) ? 'SUCCESS' : 'FAILED') . "\n";
