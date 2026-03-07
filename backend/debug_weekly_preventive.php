<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$l1 = \Illuminate\Support\Facades\DB::table('weekly_preventive')->count();
$l2 = \Illuminate\Support\Facades\DB::table('u2_weekly_preventive')->count();

echo "Weekly Preventive L1: $l1\n";
echo "Weekly Preventive L2: $l2\n";

if ($l1 > 0) {
    echo "\nSample L1 Record:\n";
    $sample = \Illuminate\Support\Facades\DB::table('weekly_preventive')->first();
    print_r($sample);
    
    echo "\nChecking source 'weekly' record:\n";
    $weekly = \Illuminate\Support\Facades\DB::table('centre_weekly')->where('id', $sample->weekly_id)->first();
    print_r($weekly);
}
