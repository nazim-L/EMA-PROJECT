<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$users = \App\Models\User::all();
foreach($users as $u) {
  echo $u->email . " => " . $u->password . " | " . (\Illuminate\Support\Facades\Hash::check('password', $u->password) ? 'OK:password' : (\Illuminate\Support\Facades\Hash::check('admin123', $u->password) ? 'OK:admin123' : 'FAILED')) . "\n";
}
