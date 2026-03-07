<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// User 5 is the Unite Admin
auth()->loginUsingId(5);

$user = auth()->user();
echo "User: {$user->name}, Unite ID: {$user->unite_id}\n\n";

$controller = app(\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class);
$request = Request::create('/api/v1/unite/consolidated/U2SrStatique', 'GET');
$response = $controller->index($request, 'U2SrStatique');

$items = $response->items();
echo "Stations returned: " . count($items) . "\n";
foreach ($items as $it) {
    echo " - ID {$it->id}: {$it->nom_sr} (centre: " . ($it->centre_name ?? 'N/A') . ", source: {$it->source_level})\n";
}
