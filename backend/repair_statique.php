<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$app->boot();

use Illuminate\Support\Facades\DB;

$affected = 0;
$records = DB::table('u2_collecte_statique')->get();

foreach ($records as $r) {
    if ($r->source_table === 'centre_commune_statics') {
        $source = DB::table('centre_commune_statics')->find($r->source_id);
        if ($source) {
            DB::table('u2_collecte_statique')->where('id', $r->id)->update([
                'centre_id' => $source->centre_id,
                'commune_id' => $source->commune_id,
                'month' => 3,
                'year' => 2026
            ]);
            $affected++;
        }
    }
}

echo "Successfully repaired $affected records in u2_collecte_statique.\n";
