<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;

foreach (User::with('role')->get() as $u) {
    echo "ID: {$u->id}, Name: {$u->name}, Role Slug: " . ($u->role->slug ?? 'NULL') . "\n";
}
