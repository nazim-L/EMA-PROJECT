<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->handle(Illuminate\Http\Request::capture());

echo "Finding a valid user with unite_id...\n";
$user = App\Models\User::whereNotNull('unite_id')->first();
if (!$user) {
    die("No users with a unite_id found.\n");
}
echo "Found User ID: " . $user->id . " with Unite ID: " . $user->unite_id . "\n";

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

$request->setUserResolver(function () use ($user) {
    return $user;
});

try {
    $controller = app()->make(App\Http\Controllers\Api\V1\Unite\EffectifController::class);
    $response = $controller->store($request);
    echo "Status: " . $response->getStatusCode() . "\n";
    echo "Content: " . $response->getContent() . "\n";
} catch (\Exception $e) {
    echo "EXCEPTION THROWN OUTSIDE CONTROLLER:\n";
    echo $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}
