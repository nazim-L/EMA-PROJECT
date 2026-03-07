<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;
use Illuminate\Http\Request;

$user = \App\Models\User::whereHas('role', function($q) { $q->where('slug', 'admin'); })->first();
auth()->login($user);

$request = new Request(['date' => '2026-03-02']); // Use a date that has data
$controller = new U2ConsolidationController();
$response = $controller->index($request, 'U2CollecteDaily');

echo json_encode($response->getData()->data[0] ?? null, JSON_PRETTY_PRINT);
