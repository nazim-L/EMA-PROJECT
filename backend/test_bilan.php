<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\V1\Unite\DashboardController;

$user = User::where('email', 'admin@ona.dz')->first();
if (!$user) {
    echo "User not found\n";
    exit;
}

$request = Request::create('/api/v1/unite/dashboard-bilan', 'GET', ['month' => 3, 'year' => 2026]);
$request->setUserResolver(fn() => $user);

$controller = new DashboardController();
$response = $controller->bilan($request);

echo json_encode($response->getData(), JSON_PRETTY_PRINT);
