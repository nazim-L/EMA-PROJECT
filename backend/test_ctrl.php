<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::find(2);
\Illuminate\Support\Facades\Auth::login($user);
$controller = app()->make(\App\Http\Controllers\Api\V1\Centre\WeeklyConsolidatedController::class);
$request = \Illuminate\Http\Request::create('/api/v1/centre/weekly/consolidated', 'GET', ['week_start' => '2026-02-28']);
$response = $controller->index($request);
$content = $response->getContent();
$data = json_decode($content, true)['data'];

echo "CentreWeekly is NULL? " . ($data['centre_weekly'] === null ? 'YES' : 'NO') . "\n";
if ($data['centre_weekly'] !== null) {
    if (isset($data['centre_weekly']['curative'])) {
        echo "Nature: " . $data['centre_weekly']['curative']['nature_incident'] . "\n";
        echo "Cadres: " . $data['centre_weekly']['curative']['nb_cadres'] . "\n";
    } else {
        echo "NO CURATIVE\n";
    }
}
