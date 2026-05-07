<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::where('email', 'admin@ona.dz')->first();
\Illuminate\Support\Facades\Auth::login($user);

$req = \Illuminate\Http\Request::create('/api/v1/unite/consolidated/U2CollecteStatique', 'GET', [
    'commune' => 1,
    'centre_id' => 1,
    'statique_location_only' => true
]);

$ctrl = new \App\Http\Controllers\Api\V1\Unite\U2ConsolidationController();
$res = $ctrl->index($req, 'U2CollecteStatique');

echo "Total returned: " . $res->total() . PHP_EOL;
echo "Items:" . json_encode($res->items(), JSON_PRETTY_PRINT) . PHP_EOL;
