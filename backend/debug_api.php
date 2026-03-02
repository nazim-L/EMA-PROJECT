<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

use App\Models\User;
use App\Http\Controllers\Api\V1\Unite\FraisStepController;
use Illuminate\Http\Request;

$app->boot();

try {
    $user = User::find(5);
    $request = Request::create('/api/v1/unite/frais-step', 'GET');
    $request->setUserResolver(fn() => $user);
    
    $controller = new FraisStepController();
    $response = $controller->index($request);
    echo $response->getContent();
} catch (\Throwable $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
}
