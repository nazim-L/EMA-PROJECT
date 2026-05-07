<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\Auth;
use App\Models\User;

// Since I can't "be" the user in the CLI easily without a session, 
// I'll check the zonetst@gmail.com user again and maybe others.
$u = User::where('email', 'zonetst@gmail.com')->first();
echo "User zonetst: Zone {$u->zone_id}\n";

// Find if there is a zone oran user
$oranUser = User::where('email', 'like', '%oran%')->first();
if ($oranUser) {
    echo "User Oran: {$oranUser->name}, Zone {$oranUser->zone_id}\n";
}
