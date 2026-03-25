<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$unite = App\Models\Unite::find(1);
if (!$unite) { die("Unite 1 not found\n"); }

// Simulate the data from the frontend format
$data = $unite->toArray();
$data['zone'] = $unite->zone->toArray();

$request = Illuminate\Http\Request::create('/api/v1/admin/unites/1', 'PUT', $data);
$request->headers->set('Accept', 'application/json');

// Login as admin
$admin = App\Models\User::where('email', 'admin@ema.dz')->first() ?? App\Models\User::first();
\Illuminate\Support\Facades\Auth::login($admin);

$response = $kernel->handle($request);
echo $response->getContent();
