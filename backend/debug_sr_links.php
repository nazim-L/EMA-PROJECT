<?php

use App\Models\Unite\U2SrStatique;
use App\Models\Unite\U2SrExploitation;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "--- U2SrExploitation with Statique Links ---\n";
$records = U2SrExploitation::orderBy('id', 'desc')->take(10)->get();
foreach ($records as $r) {
    $statique = U2SrStatique::find($r->u2_sr_statique_id);
    echo "ID: {$r->id}, Nom SR: {$r->nom_sr}, Statique ID: {$r->u2_sr_statique_id}, Statique Nom: " . ($statique ? $statique->nom_sr : "NOT FOUND") . "\n";
}
