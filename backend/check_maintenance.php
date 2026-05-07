<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$count = DB::table('u2_maintenance_bilan')->count();
$drafts = DB::table('u2_maintenance_bilan')->where('status', 'draft')->count();
echo "Total Maintenance: $count (Drafts: $drafts)\n";

$rows = DB::table('u2_maintenance_bilan')->limit(3)->get();
foreach($rows as $r) echo json_encode($r) . "\n";
