<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$uniteId = 5;
$tables = ['u2_collecte_statique', 'u2_sr_exploitation', 'u2_sr_diagnostics', 'u2_maintenance_bilan'];
foreach($tables as $t) {
    $count = DB::table($t)->where('unite_id', $uniteId)->whereIn('status', ['submitted', 'validated', 'signed'])->count();
    $draftCount = DB::table($t)->where('unite_id', $uniteId)->where('status', 'draft')->count();
    echo "$t (Unit $uniteId): $count (draft: $draftCount)\n";
}
