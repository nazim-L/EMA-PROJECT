<?php

use App\Services\CentreSr\SrReportingService;
use App\Models\Sr;
use App\Models\Unite\U2SrExploitation;
use App\Models\SrExploitation;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$service = $app->make(SrReportingService::class);
$sr = Sr::first();

echo "Testing consolidation for SR ID: {$sr->id} ({$sr->name})\n";

// Day 1
$data1 = [
    'sr_id' => $sr->id,
    'month' => 3,
    'year' => 2026,
    'submission_date' => '2026-03-01',
    'volume_releve_m3' => 100,
    'dechets_extraits_m3' => 10,
    'energie_kwh' => 50
];
echo "Saving Day 1 (2026-03-01)...\n";
$service->submitExploitation($data1);

// Day 2
$data2 = [
    'sr_id' => $sr->id,
    'month' => 3,
    'year' => 2026,
    'submission_date' => '2026-03-02',
    'volume_releve_m3' => 200,
    'dechets_extraits_m3' => 20,
    'energie_kwh' => 100
];
echo "Saving Day 2 (2026-03-02)...\n";
$service->submitExploitation($data2);

// Check L2
$count = U2SrExploitation::where('month', 3)->where('year', 2026)->count();
echo "Total L2 records for March 2026: {$count}\n";

$records = U2SrExploitation::where('month', 3)->where('year', 2026)->get();
foreach ($records as $r) {
    echo "L2 ID: {$r->id}, Date: {$r->date}, Source ID: {$r->source_id}\n";
}
