<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Services\U2SubmissionService;
use App\Models\WeeklyPreventive;
use App\Models\WeeklyCurative;

$service = app(U2SubmissionService::class);

echo "--- REPAIRING WEEKLY PREVENTIVE ---\n";
$prevs = WeeklyPreventive::all();
foreach ($prevs as $p) {
    try {
        $service->consolidate($p, 'centre');
        echo "Consolidated Preventive ID: {$p->id}\n";
    } catch (\Exception $e) {
        echo "Error for Preventive ID {$p->id}: " . $e->getMessage() . "\n";
    }
}

echo "\n--- REPAIRING WEEKLY CURATIVE ---\n";
$curs = WeeklyCurative::all();
foreach ($curs as $c) {
    try {
        $service->consolidate($c, 'centre');
        echo "Consolidated Curative ID: {$c->id}\n";
    } catch (\Exception $e) {
        echo "Error for Curative ID {$c->id}: " . $e->getMessage() . "\n";
    }
}

echo "\nDone\n";
