<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\WeeklyPreventive;
use App\Services\U2SubmissionService;

$recordId = 3;
$record = WeeklyPreventive::find($recordId);

$result = [
    'record_found' => !empty($record),
    'weekly_found' => !empty($record->weekly),
    'centre_id' => $record->weekly ? $record->weekly->centre_id : null,
];

if (!$record) {
    file_put_contents('test_consolidation_res.json', json_encode($result));
    exit;
}

$service = app(U2SubmissionService::class);

try {
    $service->consolidate($record, 'centre');
    $result['consolidate_called'] = true;
    
    $l2 = \App\Models\Unite\U2WeeklyPreventive::where('source_id', $recordId)->first();
    $result['l2_record_found'] = !empty($l2);
    if ($l2) $result['l2_id'] = $l2->id;
    
} catch (\Exception $e) {
    $result['error'] = $e->getMessage();
    $result['trace'] = $e->getTraceAsString();
}

file_put_contents('test_consolidation_res.json', json_encode($result, JSON_PRETTY_PRINT));
echo "Done\n";
