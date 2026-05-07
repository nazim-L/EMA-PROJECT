<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$u = \App\Models\User::where('email', 'unitetst@gmail.com')->first();
$u->password = 'password';
$u->save();

echo "Password fixed. Checking:\n";
echo "OK: " . (\Illuminate\Support\Facades\Hash::check('password', $u->password) ? 'YES' : 'NO') . "\n";
