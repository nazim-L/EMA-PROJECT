<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$row = DB::table('u2_sr_exploitation')->where('unite_id', 5)->first();
echo "SR Exploitation: " . json_encode($row) . "\n";

$row2 = DB::table('u2_sr_diagnostics')->where('unite_id', 5)->first();
echo "SR Diagnostic: " . json_encode($row2) . "\n";
