<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

error_reporting(E_ALL);
ini_set('display_errors', 1);

use App\Models\WeeklyPreventive;
use App\Services\U2SubmissionService;

$recordId = 3; // The record we found in L1 for Feb 28
$record = WeeklyPreventive::find($recordId);

if (!$record) {
    die("Record $recordId not found in weekly_preventive\n");
}

echo "Consolidating WeeklyPreventive ID: $recordId\n";
echo "Weekly ID: {$record->weekly_id}\n";
echo "Weekly Parent: " . ($record->weekly ? "Found (Centre: {$record->weekly->centre_id})" : "NULL") . "\n";

$service = app(U2SubmissionService::class);

try {
    $service->consolidate($record, 'centre');
    echo "Consolidation call finished.\n";
    
    $l2 = \App\Models\Unite\U2WeeklyPreventive::where('source_id', $recordId)->first();
    echo $l2 ? "SUCCESS: Record created in L2 with ID {$l2->id}\n" : "FAILURE: Record NOT created in L2\n";
    
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
}
