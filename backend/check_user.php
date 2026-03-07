<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$u = \App\Models\User::where('name', 'Admin Centre Test')->first();
if ($u) {
    echo "user_id: " . $u->id . "\n";
    echo "centre_id: " . $u->centre_id . "\n";
} else {
    echo "User not found.\n";
}
