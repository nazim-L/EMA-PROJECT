<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$tables = ['u2_collecte_statique', 'u2_sr_exploitation', 'u2_sr_diagnostics', 'u2_maintenance_bilan'];
foreach($tables as $t) {
    $count = DB::table($t)->whereIn('status', ['submitted', 'validated', 'signed'])->count();
    $draftCount = DB::table($t)->where('status', 'draft')->count();
    echo "$t: $count (draft: $draftCount)\n";
}
