<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::first();
auth()->login($user);

$request = Illuminate\Http\Request::create('/api/v1/unite/consolidated/U2CollecteDaily', 'GET', [
    'date' => '2026-04-07',
    'centre_id' => '1',
    'commune' => '1',
]);

$controller = new \App\Http\Controllers\Api\V1\Unite\U2ConsolidationController();
$responseDaily = $controller->index($request, 'U2CollecteDaily');
echo "=== U2CollecteDaily ===\n";
echo json_encode($responseDaily->toArray(), JSON_PRETTY_PRINT) . "\n\n";

$requestTravaux = Illuminate\Http\Request::create('/api/v1/unite/consolidated/U2CollecteTravaux', 'GET', [
    'date' => '2026-04-07',
    'centre_id' => '1',
    'commune' => '1',
]);
$responseTravaux = $controller->index($requestTravaux, 'U2CollecteTravaux');
echo "=== U2CollecteTravaux ===\n";
echo json_encode($responseTravaux->toArray(), JSON_PRETTY_PRINT) . "\n\n";
