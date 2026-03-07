<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Sr;
use App\Models\User;

$out = "--- SR DATA ---\n";
$srs = Sr::all();
foreach ($srs as $sr) {
    $out .= "ID: {$sr->id}, Name: {$sr->name}, Centre SR ID: " . ($sr->centre_sr_id ?? 'NULL') . "\n";
}

$out .= "\n--- USER DATA ---\n";
$users = User::all();
foreach ($users as $user) {
    $out .= "ID: {$user->id}, Name: {$user->name}, Role Slug: " . ($user->role->slug ?? 'N/A') . ", Centre SR ID: " . ($user->centre_sr_id ?? 'NULL') . "\n";
}

file_put_contents('debug_ids_output.txt', $out);
echo "Output written to debug_ids_output.txt\n";
