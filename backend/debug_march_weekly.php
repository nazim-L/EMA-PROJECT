<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$marchRecords = \App\Models\CentreWeekly::where('week_start', 'like', '2026-03%')
    ->orWhere('week_start', 'like', '2026-02%')
    ->with(['preventive', 'curative'])
    ->get()
    ->map(function($h) {
        return [
            'id' => $h->id,
            'week_start' => $h->week_start,
            'centre_id' => $h->centre_id,
            'is_signed' => !empty($h->signature_hash),
            'has_preventive' => !empty($h->preventive),
            'has_curative' => !empty($h->curative)
        ];
    });

file_put_contents('weekly_march_debug.json', json_encode($marchRecords, JSON_PRETTY_PRINT));
echo "Done. Saved to weekly_march_debug.json\n";
