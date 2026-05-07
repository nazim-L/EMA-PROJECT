<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
use Illuminate\Support\Facades\DB;

$row = DB::table('u2_collecte_statique')->where('unite_id', 5)->first();
echo json_encode($row) . "\n";
