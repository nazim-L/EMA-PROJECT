<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$tables = ['u2_collecte_daily', 'u2_collecte_travaux', 'u2_collecte_statique'];

foreach ($tables as $tableName) {
    $columns = Illuminate\Support\Facades\Schema::getColumnListing($tableName);
    echo "=== {$tableName} columns ===\n";
    echo implode(', ', $columns) . "\n";
    echo "has 'commune': " . (Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune') ? 'YES' : 'NO') . "\n";
    echo "has 'commune_id': " . (Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune_id') ? 'YES' : 'NO') . "\n";
    echo "has 'centre_id': " . (Illuminate\Support\Facades\Schema::hasColumn($tableName, 'centre_id') ? 'YES' : 'NO') . "\n";
    echo "has 'date_reference': " . (Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_reference') ? 'YES' : 'NO') . "\n\n";
}

// Now test with REAL controller logic (Schema guards included)
echo "=== Testing with REAL controller commune filter logic ===\n";
$tableName = 'u2_collecte_daily';
$modelClass = App\Models\Unite\U2CollecteDaily::class;

$query = $modelClass::query();
$query->where($tableName . '.unite_id', 1);

// location model join
$query->select($tableName . '.*')
      ->leftJoin('centres', $tableName . '.centre_id', '=', 'centres.id')
      ->leftJoin('communes', $tableName . '.commune_id', '=', 'communes.id')
      ->addSelect('centres.name as centre_name', 'communes.name as commune_name');

// Centre filter
$query->where($tableName . '.centre_id', 1);

// Commune filter — exact copy of controller logic
$communeId = 1;
if ($communeId > 0 && Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune_id')) {
    $communeRow = App\Models\Commune::find($communeId);
    $communeName = $communeRow?->name;
    $centreIdForCommune = $communeRow?->centre_id;

    echo "  Commune: id={$communeId} name={$communeName} centre={$centreIdForCommune}\n";
    echo "  Schema check 'commune': " . (Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune') ? 'YES -> will add orWhere' : 'NO -> skipped') . "\n";

    $query->where(function ($q) use ($tableName, $communeId, $communeName, $centreIdForCommune) {
        $q->where($tableName . '.commune_id', $communeId);

        if ($centreIdForCommune && Illuminate\Support\Facades\Schema::hasColumn($tableName, 'centre_id')) {
            $q->orWhere(function ($q2) use ($tableName, $centreIdForCommune) {
                $q2->whereNull($tableName . '.commune_id')
                    ->where($tableName . '.centre_id', $centreIdForCommune);
            });
        }

        if ($communeName && Illuminate\Support\Facades\Schema::hasColumn($tableName, 'commune')) {
            echo "  *** Adding orWhere for commune text column ***\n";
            $q->orWhere($tableName . '.commune', $communeName);
        }
    });
}

// Date filter
$query->where($tableName . '.date_reference', '2026-04-07');

echo "\nSQL: " . $query->toSql() . "\n";
echo "Bindings: " . json_encode($query->getBindings()) . "\n";

try {
    $results = $query->get();
    echo "\nResults count: " . $results->count() . "\n";
    foreach ($results as $r) {
        echo "  ID:{$r->id} centre:{$r->centre_name} commune:{$r->commune_name} date:{$r->date_reference}\n";
    }
} catch (Exception $e) {
    echo "\nERROR: " . $e->getMessage() . "\n";
}
