<?php
require __DIR__.'/backend/vendor/autoload.php';
$app = require_once __DIR__.'/backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;
use Illuminate\Http\Request;

$user = User::find(3); // The unitetst@gmail.com user
auth()->login($user);

$request = Request::create('/api/v1/unite/consolidated/U2EnergieStep', 'GET');
$controller = new U2ConsolidationController();
$response = $controller->index($request, 'U2EnergieStep');

echo json_encode($response);
