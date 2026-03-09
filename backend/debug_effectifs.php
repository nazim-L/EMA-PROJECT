<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$user = App\Models\User::find(2);
auth()->login($user);

$request = Illuminate\Http\Request::create('/api/v1/unite/effectifs', 'POST', [
    'month' => 4,
    'year' => 2026,
    'effectifs' => [
        [
            'type' => 'permanent',
            'siege_cadre' => 1,
            'siege_maitrise' => 2,
            'siege_execution' => 3,
            'step_cadre' => 0,
            'step_maitrise' => 0,
            'step_execution' => 0,
            'centres_cadre' => 0,
            'centres_maitrise' => 0,
            'centres_execution' => 0,
            'sr_cadre' => 0,
            'sr_maitrise' => 0,
            'sr_execution' => 0,
        ]
    ]
]);

try {
    $response = app()->handle($request);
    echo "Status: " . $response->getStatusCode() . "\n";
    echo "Content: " . $response->getContent() . "\n";
} catch (\Exception $e) {
    echo "EXCEPTION: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
