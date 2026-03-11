<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Http\Controllers\Api\V1\Unite\DashboardController;
use Illuminate\Http\Request;
use App\Models\Unite;

$unite = Unite::first();
if (!$unite) {
    echo "No Unite found\n";
    exit;
}

$request = new Request([
    'month' => 3,
    'year' => 2026
]);

$controller = app(DashboardController::class);
// Manually authenticate or mock user if needed, but for now let's try calling the method directly if possible or mock the auth
auth()->loginUsingId(5); // Adjust ID as needed from the error log

try {
    $response = $controller->bilan($request);
    echo "Status: " . $response->getStatusCode() . "\n";
    $content = json_decode($response->getContent(), true);
    if (isset($content['data'])) {
        echo "Keys: " . implode(', ', array_keys($content['data'])) . "\n";
        echo "Collecte Quotidien count: " . count($content['data']['collecte']['quotidien']) . "\n";
    } else {
        echo "Error Response: " . $response->getContent() . "\n";
    }
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "Trace: " . $e->getTraceAsString() . "\n";
}
