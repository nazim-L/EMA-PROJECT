<?php
// Fix unite user password
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

// Check all test users
$emails = ['centretst@gmail.com','centresrtst@gmail.com','unitetst@gmail.com','zonetst@gmail.com','dgtst@gmail.com'];

foreach ($emails as $email) {
    $user = User::where('email', $email)->first();
    if ($user) {
        $canLogin = Hash::check('password', $user->password);
        echo "$email => exists, role={$user->role_id}, unite_id={$user->unite_id}, password_ok=" . ($canLogin ? 'YES' : 'NO') . "\n";
        
        if (!$canLogin) {
            $user->password = 'password';
            $user->save();
            echo "  => Password RESET to 'password'\n";
            // Verify
            $user->refresh();
            $canNow = Hash::check('password', $user->password);
            echo "  => Verify after reset: " . ($canNow ? 'YES' : 'NO') . "\n";
        }
    } else {
        echo "$email => NOT FOUND\n";
    }
}

echo "\nDone.\n";
