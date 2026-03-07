<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

auth()->loginUsingId(1);

$user = auth()->user();
echo "User ID: " . $user->id . "\n";
echo "User unite_id: " . $user->unite_id . "\n";
echo "User role: " . ($user->role?->slug ?? 'none') . "\n\n";

// Test the count with vs without auth()
$countWithAuto = \App\Models\Unite\U2SrStatique::where('u2_sr_statique.unite_id', $user->unite_id)->count();
echo "Count with user->unite_id ({$user->unite_id}): $countWithAuto\n";

$countAll = \App\Models\Unite\U2SrStatique::count();
echo "Total U2SrStatique: $countAll\n";

$distinctUnites = \App\Models\Unite\U2SrStatique::distinct('unite_id')->pluck('unite_id');
echo "Distinct unite_ids in u2_sr_statique: " . json_encode($distinctUnites) . "\n";
