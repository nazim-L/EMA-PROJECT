<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$tables = ['u2_collecte_daily', 'u2_collecte_travaux', 'u2_weekly_preventive', 'u2_weekly_curative'];

foreach ($tables as $tableName) {
    echo "--- Checking $tableName ---\n";
    $records = \Illuminate\Support\Facades\DB::table($tableName)->get();
    
    foreach ($records as $record) {
        $sourceId = $record->source_id;
        $sourceLevel = $record->source_level;
        $sourceTable = $record->source_table;
        
        $sourceRecord = \Illuminate\Support\Facades\DB::table($sourceTable)->where('id', $sourceId)->first();
        if (!$sourceRecord) continue;
        
        $centreId = $sourceRecord->centre_id ?? null;
        if (!$centreId && isset($sourceRecord->daily_id)) {
            $daily = \Illuminate\Support\Facades\DB::table('centre_commune_daily')->where('id', $sourceRecord->daily_id)->first();
            $centreId = $daily->centre_id ?? null;
        }
        if (!$centreId && isset($sourceRecord->weekly_id)) {
            $weekly = \Illuminate\Support\Facades\DB::table('centre_weekly')->where('id', $sourceRecord->weekly_id)->first();
            $centreId = $weekly->centre_id ?? null;
        }
        
        $communeId = $sourceRecord->commune_id ?? null;
        if (!$communeId && isset($sourceRecord->daily_id)) {
            $daily = \Illuminate\Support\Facades\DB::table('centre_commune_daily')->where('id', $sourceRecord->daily_id)->first();
            $communeId = $daily->commune_id ?? null;
        }
        if (!$communeId && isset($sourceRecord->weekly_id)) {
            $weekly = \Illuminate\Support\Facades\DB::table('centre_weekly')->where('id', $sourceRecord->weekly_id)->first();
            $communeId = $weekly->commune_id ?? null;
        }

        // Final fallback for centre_id if still null
        if (!$centreId) {
             // Maybe it's a direct centre model?
        }

        \Illuminate\Support\Facades\DB::table($tableName)->where('id', $record->id)->update([
            'centre_id' => $centreId,
            'commune_id' => $communeId
        ]);
        
        echo "Updated record ID:{$record->id} in $tableName (Centre:$centreId, Commune:$communeId)\n";
    }
}

echo "\nAll tables updated.\n";
