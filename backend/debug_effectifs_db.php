<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->handle(Illuminate\Http\Request::capture());

try {
    App\Models\Unite\U2CoutsEffectifs::updateOrCreate(
        [
            'unite_id' => 2,
            'month' => 4,
            'year' => 2026,
            'type' => 'permanent'
        ],
        [
            'siege_cadre' => 1,
            'siege_maitrise' => 0,
            'siege_execution' => 0,
            'step_cadre' => 0,
            'step_maitrise' => 0,
            'step_execution' => 0,
            'centres_cadre' => 0,
            'centres_maitrise' => 0,
            'centres_execution' => 0,
            'sr_cadre' => 0,
            'sr_maitrise' => 0,
            'sr_execution' => 0,
            'status' => 'submitted'
        ]
    );
    echo "SUCCESS\n";
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
