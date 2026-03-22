<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Http\Controllers\Api\V1\DG\BilanController;
use Illuminate\Http\Request;

$controller = new BilanController();
$request = new Request([
    'module' => 'sr_exploitation',
    'month' => 3,
    'year' => 2026,
    'consolidated' => 'true'
]);

echo "Simulating API: getModuleData(sr_exploitation, March 2026, consolidated=true)\n";
$response = $controller->getModuleData($request);
echo "Response Status: " . $response->status() . "\n";
$content = json_decode($response->content(), true);
echo "Records Count: " . ($content['count'] ?? 0) . "\n";

if (!empty($content['records'])) {
    echo "First Record Example:\n";
    print_r(array_slice($content['records'][0], 0, 10));
} else {
    echo "NO RECORDS IN RESPONSE.\n";
}

// Check without consolidation
$requestRaw = new Request([
    'module' => 'sr_exploitation',
    'month' => 3,
    'year' => 2026,
    'consolidated' => 'false'
]);
echo "\nSimulating API: getModuleData(sr_exploitation, March 2026, consolidated=false)\n";
$responseRaw = $controller->getModuleData($requestRaw);
$contentRaw = json_decode($responseRaw->content(), true);
echo "Raw Records Count: " . ($contentRaw['count'] ?? 0) . "\n";
