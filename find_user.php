<?php
require __DIR__.'/backend/vendor/autoload.php';
$app = require_once __DIR__.'/backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::whereHas('role', function($q) {
    $q->where('slug', 'unite_admin');
})->first();

if ($user) {
    echo "User ID: " . $user->id . "\n";
    echo "Email: " . $user->email . "\n";
    echo "Unite ID: " . $user->unite_id . "\n";
} else {
    echo "No unite_admin user found.\n";
}
