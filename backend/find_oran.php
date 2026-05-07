<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$oran = DB::table('zones')->where('name', 'like', '%Oran%')->first();
if ($oran) {
    echo "Oran Zone ID: {$oran->id}\n";
    $unites = DB::table('unites')->where('zone_id', $oran->id)->get();
    foreach ($unites as $u) {
        echo "Unit: {$u->name} (ID: {$u->id})\n";
    }
} else {
    echo "Oran zone not found. Existing zones:\n";
    $zones = DB::table('zones')->get();
    foreach($zones as $z) echo "- {$z->name} (ID: {$z->id})\n";
}
