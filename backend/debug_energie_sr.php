<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$user = App\Models\User::find(2);

auth()->login($user);

$request = Illuminate\Http\Request::create('/api/v1/unite/entry/energie-sr', 'POST', [
    'station_relevage_name'    => 'Station Test SR',
    'pmd_kw'                   => 10,
    'energie_active_kwh'       => 100,
    'energie_reactive_kvarh'   => 50,
    'pma_kw'                   => 15,
    'rapport_q_p'              => 0.5,
    'montant_facture_da'       => 5000,
    'taux_consommation_kwh_m3' => 0.2,
    'month'                    => 3,
    'year'                     => 2026,
]);

$response = $kernel->handle($request);

echo "Status: " . $response->getStatusCode() . "\n";
echo "Content: " . $response->getContent() . "\n";
