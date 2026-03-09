<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;

$user = User::find(1); // Administrator (admin_centre)
auth()->login($user);

$request = new Request([
    'centre_id' => 'all',
    'date' => date('Y-m-d'),
    'search' => '',
    'status' => 'all'
]);

$controller = new U2ConsolidationController();
$paginator = $controller->index($request, 'U2CoutsFraisCentre');

echo "Data Count: " . $paginator->total() . "\n";
echo "Response Body: " . json_encode($paginator->items(), JSON_PRETTY_PRINT) . "\n";
