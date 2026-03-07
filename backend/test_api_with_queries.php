<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(1);

DB::enableQueryLog();

$controller = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
$request = Request::create('/api/v1/unite/consolidated/U2SrStatique', 'GET');
$response = $controller->index($request, 'U2SrStatique');

$queries = DB::getQueryLog();
foreach($queries as $q) {
    if (strpos($q['query'], 'u2_sr_statique') !== false && strpos($q['query'], 'count') === false) {
        $sql = str_replace(array_fill(0, count($q['bindings']), '?'), array_map(function($val) {
            return is_numeric($val) ? $val : "'".$val."'";
        }, $q['bindings']), $q['query']);
        
        echo "EXECUTED SQL:\n" . $sql . "\n";
    }
}
