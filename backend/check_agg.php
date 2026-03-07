<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = \Illuminate\Http\Request::create('/api/v1/centre/weekly/consolidated', 'GET', ['week_start' => '2026-02-28']);
$user = \App\Models\User::find(2); // Admin Centre Test
\Illuminate\Support\Facades\Auth::login($user);

$controller = new \App\Http\Controllers\Api\V1\Centre\WeeklyConsolidatedController();
$response = $controller->index($request);

$data = json_decode($response->getContent(), true)['data'];
$aggregate_dechets = 0;
foreach($data['communes'] as $c) {
    if ($c['weekly_data']) {
        $aggregate_dechets += $c['weekly_data']['dechets_evacues_m3'];
    }
}
echo "Total Dechets Evacues M3 for 2026-02-28 is: " . $aggregate_dechets . "\n";
