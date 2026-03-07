<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Sr;
use App\Models\User;

echo "--- SR DATA ---\n";
$srs = Sr::all();
foreach ($srs as $sr) {
    echo "ID: {$sr->id}, Name: {$sr->name}, Centre SR ID: {$sr->centre_sr_id}\n";
}

echo "\n--- USER DATA ---\n";
$users = User::all();
foreach ($users as $user) {
    echo "ID: {$user->id}, Name: {$user->name}, Role: " . ($user->role->slug ?? 'N/A') . ", Centre SR ID: " . ($user->centre_sr_id ?? 'NULL') . "\n";
}
