<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(1);

// Replicate exactly what the controller does for U2SrStatique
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

echo "Count: " . $query->count() . "\n";
echo "SQL: " . $query->toSql() . "\n";
echo "Bindings: " . json_encode($query->getBindings()) . "\n";
$results = $query->get();
echo "Results: " . json_encode($results->map(fn($r) => ['id' => $r->id, 'nom_sr' => $r->nom_sr, 'centre_name' => $r->centre_name])) . "\n";
