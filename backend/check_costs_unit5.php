<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$uniteId = 5;
$tables = ['u2_couts_frais_sr', 'u2_couts_frais_step'];
foreach($tables as $t) {
    $count = DB::table($t)->where('unite_id', $uniteId)->count();
    echo "$t (Unit $uniteId): $count\n";
    if($count > 0) {
        $rows = DB::table($t)->where('unite_id', $uniteId)->get();
        foreach($rows as $r) echo json_encode($r) . "\n";
    }
}
