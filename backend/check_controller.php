<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::first();
\Illuminate\Support\Facades\Auth::login($user);

$req = \Illuminate\Http\Request::create('/api', 'GET', [
    'commune' => 1,
    'centre_id' => 1,
    'statique_location_only' => true
]);

$ctrl = new \App\Http\Controllers\Api\V1\Unite\U2ConsolidationController();
$res = $ctrl->index($req, 'U2CollecteStatique');

echo "Total returned: " . $res->total() . PHP_EOL;
echo "Items:" . json_encode($res->items(), JSON_PRETTY_PRINT) . PHP_EOL;

// Now let's print the actual SQL generated
$query = \App\Models\Unite\U2CollecteStatique::query();
$query->where('u2_collecte_statique.unite_id', 1);

// emulate controller
$query->select('u2_collecte_statique.*')
      ->leftJoin('centres', 'u2_collecte_statique.centre_id', '=', 'centres.id')
      ->leftJoin('communes', 'u2_collecte_statique.commune_id', '=', 'communes.id')
      ->addSelect('centres.name as centre_name', 'communes.name as commune_name');

$query->where('u2_collecte_statique.centre_id', 1);

$communeId = 1;
$communeRow = \App\Models\Commune::find($communeId);
$communeName = $communeRow?->name;
$centreIdForCommune = $communeRow?->centre_id;

$query->where(function ($q) use ($communeId, $communeName, $centreIdForCommune) {
    $q->where('u2_collecte_statique.commune_id', $communeId);
    if ($centreIdForCommune) {
        $q->orWhere(function ($q2) use ($centreIdForCommune) {
            $q2->whereNull('u2_collecte_statique.commune_id')
               ->where('u2_collecte_statique.centre_id', $centreIdForCommune);
        });
    }
});

// Output SQL query
echo "\nSQL Query:\n";
echo $query->toSql() . "\n";
echo json_encode($query->getBindings()) . "\n";

