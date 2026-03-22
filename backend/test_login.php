<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

$email = 'dg@ona.dz';
$password = 'password123';

$user = User::where('email', $email)->first();

if (!$user) {
    echo "USER NOT FOUND IN DB\n";
    exit;
}

echo "User found: " . $user->email . "\n";
echo "Input Password: " . $password . "\n";
echo "Stored Hash: " . $user->password . "\n";

if (Hash::check($password, $user->password)) {
    echo "Hash::check: SUCCESS\n";
} else {
    echo "Hash::check: FAILED\n";
}

if (Auth::attempt(['email' => $email, 'password' => $password])) {
    echo "Auth::attempt: SUCCESS\n";
} else {
    echo "Auth::attempt: FAILED\n";
}
