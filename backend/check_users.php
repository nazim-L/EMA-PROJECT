<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "Users count: " . \App\Models\User::count() . "\n";
foreach (\App\Models\User::all() as $u) {
    echo "- " . $u->email . " (Role: " . ($u->role ? $u->role->slug : 'none') . ")\n";
}
