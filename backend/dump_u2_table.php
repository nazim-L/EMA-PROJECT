<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Unite\U2CoutsFraisCentre;

$records = U2CoutsFraisCentre::with('centre')->get();
foreach ($records as $r) {
    echo "ID: {$r->id}, Date: {$r->date_reference}, Unite: {$r->unite_id}, Centre: {$r->centre->name} (ID: {$r->centre_id})\n";
    echo "Personnel: {$r->frais_personnel_cadre}, Maintenance: {$r->achats_pdr}, Total: {$r->total_general_da}\n";
    echo "----------------------------------------\n";
}
if ($records->isEmpty()) {
    echo "Table empty.\n";
}
