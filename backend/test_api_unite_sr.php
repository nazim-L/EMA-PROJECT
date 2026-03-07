<?php

use Illuminate\Http\Request;
use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;
use App\Models\User;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// Login as Unit Admin
$user = User::where('name', 'like', '%Unite%')->first();
auth()->login($user);

echo "Logged in as: {$user->name} (Unite ID: {$user->unite_id})\n";

$controller = new U2ConsolidationController();
$request = Request::create('/api/v1/unite/consolidated/U2SrExploitation', 'GET', [
    'date' => '2026-03-07'
]);

$response = $controller->index($request, 'U2SrExploitation');
// If it returns a JsonResponse, we need to decode it.
// But calling index directly in PHP usually returns the paginator/data.
$items = $response instanceof \Illuminate\Http\JsonResponse ? $response->getData()->data : $response;

echo "Response Count: " . count($items) . "\n";
foreach ($items as $record) {
    echo "ID: " . ($record->id ?? '?') . ", Nom SR: " . ($record->nom_sr ?? '?') . ", Centre: " . ($record->centre_name ?? 'MISSING') . ", Date: " . ($record->date ?? '?') . ", Status: " . ($record->status ?? '?') . "\n";
}

// Check with ALL dates (no date filter)
$requestAll = Request::create('/api/v1/unite/consolidated/U2SrExploitation', 'GET');
$responseAll = $controller->index($requestAll, 'U2SrExploitation');
$itemsAll = $responseAll instanceof \Illuminate\Http\JsonResponse ? $responseAll->getData()->data : $responseAll;
echo "\nTotal Records (No Filter): " . count($itemsAll) . "\n";
foreach ($itemsAll as $record) {
    echo "ID: " . ($record->id ?? '?') . ", Nom SR: " . ($record->nom_sr ?? '?') . ", Date: " . ($record->date ?? '?') . ", Status: " . ($record->status ?? '?') . "\n";
}
