<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\DailyInterventions;
use App\Models\CentreCommuneDaily;
use App\Models\Unite\U2CollecteDaily;
use App\Services\U2SubmissionService;
use Illuminate\Support\Facades\DB;

// Find a record to test
$l1 = DailyInterventions::first();
if (!$l1) {
    die("No DailyInterventions found to test.\n");
}

echo "L1 ID: {$l1->id}\n";
echo "L1 volume_collecte_m3: {$l1->volume_collecte_m3}\n";

$service = app(U2SubmissionService::class);

DB::beginTransaction();
try {
    $service->consolidate($l1, 'centre');
    
    $l2 = U2CollecteDaily::where('source_id', $l1->id)->where('source_table', 'daily_interventions')->first();
    
    if ($l2) {
        echo "L2 found!\n";
        echo "L2 volume_collecte_m3: {$l2->volume_collecte_m3}\n";
        
        if ($l2->volume_collecte_m3 == $l1->volume_collecte_m3) {
            echo "SUCCESS: Data MATCH!\n";
        } else {
            echo "FAILURE: Data MISMATCH!\n";
        }
    } else {
        echo "L2 NOT FOUND after consolidation.\n";
    }
} finally {
    DB::rollBack();
}
