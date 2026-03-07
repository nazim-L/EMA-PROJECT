<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(1); // user 1
DB::enableQueryLog();

$controller = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
$request = Request::create('/api/v1/unite/consolidated/U2SrStatique', 'GET');
$response = $controller->index($request, 'U2SrStatique');

echo json_encode(DB::getQueryLog(), JSON_PRETTY_PRINT);
