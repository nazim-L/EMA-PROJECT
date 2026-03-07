<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$tables = ['u2_collecte_daily', 'u2_collecte_travaux', 'u2_weekly_preventive', 'u2_weekly_curative'];

foreach ($tables as $tableName) {
    if (!\Illuminate\Support\Facades\Schema::hasTable($tableName)) continue;
    
    echo "--- Checking $tableName ---\n";
    $records = \Illuminate\Support\Facades\DB::table($tableName)->get();
    
    foreach ($records as $record) {
        $sourceId = $record->source_id;
        $sourceTable = $record->source_table;
        
        if (!$sourceTable || !\Illuminate\Support\Facades\Schema::hasTable($sourceTable)) {
             // Try to guess from the model type if table is missing
             if (strpos($tableName, 'daily') !== false) $sourceTable = 'centre_commune_daily';
             elseif (strpos($tableName, 'travaux') !== false) $sourceTable = 'daily_travaux';
             elseif (strpos($tableName, 'preventive') !== false) $sourceTable = 'weekly_preventive';
             elseif (strpos($tableName, 'curative') !== false) $sourceTable = 'weekly_curative';
        }
        
        if (!$sourceTable || !\Illuminate\Support\Facades\Schema::hasTable($sourceTable)) continue;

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

        \Illuminate\Support\Facades\DB::table($tableName)->where('id', $record->id)->update([
            'centre_id' => $centreId,
            'commune_id' => $communeId
        ]);
        
        echo "Updated record ID:{$record->id} in $tableName (Centre:".($centreId??'N/A').", Commune:".($communeId??'N/A').")\n";
    }
}

echo "\nAll tables updated.\n";
