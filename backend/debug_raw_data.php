<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Unite\U2CollecteDaily;

$uniteId = 1; // Assuming 1 for test
$tableName = 'u2_collecte_daily';
$query = U2CollecteDaily::where($tableName . '.unite_id', '>', 0)
          ->select($tableName . '.*')
          ->leftJoin('centres', $tableName . '.centre_id', '=', 'centres.id')
          ->leftJoin('communes', $tableName . '.commune_id', '=', 'communes.id')
          ->addSelect('centres.name as centre_name', 'communes.name as commune_name')
          ->limit(1);

$res = $query->first();
if ($res) {
    echo "Data Found:\n";
    echo "ID: " . $res->id . "\n";
    echo "Centre Name: " . ($res->centre_name ?? 'NULL') . "\n";
    echo "Commune Name: " . ($res->commune_name ?? 'NULL') . "\n";
    echo "Full JSON: " . $res->toJson() . "\n";
} else {
    echo "No rows found in u2_collecte_daily\n";
}
