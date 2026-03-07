<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$records = \App\Models\Unite\U2CollecteDaily::whereNull('commune_id')->get();
echo "Found " . $records->count() . " records with missing commune_id.\n";

foreach ($records as $record) {
    if ($record->source_table === 'centre_commune_daily') {
        $source = \App\Models\CentreCommuneDaily::find($record->source_id);
        if ($source && $source->commune_id) {
            $record->update(['commune_id' => $source->commune_id]);
            echo "Updated record ID:{$record->id} with CommuneID:{$source->commune_id}\n";
        }
    }
}

echo "Correction complete.\n";
