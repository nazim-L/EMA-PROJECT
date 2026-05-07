<?php
require __DIR__.'/backend/vendor/autoload.php';
$app = require_once __DIR__.'/backend/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Unite\U2EnergieStep;

$records = U2EnergieStep::all();
echo "Total Records: " . $records->count() . "\n";
foreach ($records as $r) {
    echo "ID: {$r->id} | Status: {$r->status} | Month: {$r->month} | Year: {$r->year} | Station: {$r->station_epuration_name}\n";
}
