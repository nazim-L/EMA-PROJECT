<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use App\Models\Unite;

echo Unite::count() . " units total, " . Unite::where('is_active', true)->count() . " active\n";
foreach(Unite::all() as $u) {
    echo "{$u->name} (ID:{$u->id}, Zone:{$u->zone_id}, Active:" . ($u->is_active ? 'Y' : 'N') . ")\n";
}
