<?php

use App\Models\Sr;
use App\Models\SrExploitation;
use App\Models\CentreSr;
use App\Models\Unite\U2SrStatique;
use App\Models\Unite\U2SrExploitation;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "--- SRs and CentreSRs unite_id ---\n";
$srs = Sr::all(['id', 'name', 'centre_sr_id']);
foreach ($srs as $sr) {
    $centreSr = CentreSr::find($sr->centre_sr_id);
    echo "SR ID: {$sr->id}, Name: {$sr->name}, CentreSR ID: {$sr->centre_sr_id}, Unit ID: " . ($centreSr ? $centreSr->unite_id : "N/A") . "\n";
}

echo "\n--- U2SrExploitation Status and Unite ID ---\n";
$l2Records = U2SrExploitation::orderBy('id', 'desc')->take(10)->get();
foreach ($l2Records as $l2) {
    echo "L2 ID: {$l2->id}, Unite ID: {$l2->unite_id}, Source ID: {$l2->source_id}, Source Level: {$l2->source_level}, Status: {$l2->status}, Date: {$l2->date}\n";
}

echo "\n--- User Info (Unit Admin) ---\n";
$user = \App\Models\User::where('name', 'like', '%Unite%')->first();
if ($user) {
    echo "User: {$user->name}, Unite ID: {$user->unite_id}\n";
} else {
    echo "Unite Admin User NOT FOUND\n";
}
