<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Sr;
use App\Models\User;

$id = 1;
$sr = Sr::find($id);

if (!$sr) {
    echo "SR ID $id NOT found.\n";
    exit;
}

echo "SR Info:\n";
echo "ID: " . $sr->id . "\n";
echo "Name: " . $sr->name . "\n";
echo "Centre SR ID: " . $sr->centre_sr_id . "\n";

echo "\nRelated Data Check:\n";
echo "Exploitations: " . ($sr->exploitations()->exists() ? "YES" : "NO") . "\n";
echo "Costs: " . ($sr->costs()->exists() ? "YES" : "NO") . "\n";
echo "Shutdowns: " . ($sr->shutdowns()->exists() ? "YES" : "NO") . "\n";

// Check current user if possible (simulated or just check common users)
$users = User::where('centre_sr_id', $sr->centre_sr_id)->get();
echo "\nUsers for this Centre SR:\n";
foreach ($users as $user) {
    echo "User: {$user->name} (ID: {$user->id}), Role: " . ($user->role ? $user->role->name : 'N/A') . ", Role Slug: " . ($user->role ? $user->role->slug : 'N/A') . "\n";
}
