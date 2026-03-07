<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$modelClass = 'U2SrStatique';
$fullModelClass = "App\\Models\\Unite\\" . $modelClass;
$tableName = 'u2_sr_statique';
$query = $fullModelClass::where($tableName . '.unite_id', 1);

$query->leftJoin('srs', function($join) use ($tableName) {
    $join->on($tableName . '.source_id', '=', 'srs.id')
         ->where($tableName . '.source_level', '=', 'centre_sr');
})
->leftJoin('centre_sr', 'srs.centre_sr_id', '=', 'centre_sr.id');

// Let's add the rest of the controller exactly
// ...
echo json_encode([
    'count' => $query->count()
]);
