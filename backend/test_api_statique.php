<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(1);
$controller = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
$request = Request::create('/api/v1/unite/consolidated/U2SrStatique', 'GET');

$modelClass = 'U2SrStatique';
$fullModelClass = "App\\Models\\Unite\\" . $modelClass;
$uniteId = auth()->user()->unite_id;
$tableName = (new $fullModelClass)->getTable();
$query = $fullModelClass::where($tableName . '.unite_id', $uniteId);
$query->select($tableName . '.*');
$query->leftJoin('srs', function($join) use ($tableName) {
    $join->on($tableName . '.source_id', '=', 'srs.id')
         ->where($tableName . '.source_level', '=', 'centre_sr');
})
->leftJoin('centre_sr', 'srs.centre_sr_id', '=', 'centre_sr.id')
->addSelect('centre_sr.name as centre_name');

// In the controller:
// if ($request->has('status') && $request->status !== 'all') { $query->where($tableName . '.status', $request->status); }
// BUT $request from the test doesn't have status, yet testing through the controller failed. Let's see if there's any global scope 

echo json_encode([
    'sql' => $query->toSql(),
    'bindings' => $query->getBindings(),
    'results' => $query->get()->toArray()
], JSON_PRETTY_PRINT);
