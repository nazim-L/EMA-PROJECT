<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use App\Models\User;

$u = User::where('email', 'zonetst@gmail.com')->first();
if ($u) {
    echo "User: {$u->name}, Email: {$u->email}, Zone ID: {$u->zone_id}\n";
} else {
    echo "User not found\n";
}
