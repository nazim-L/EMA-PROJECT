<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$sources = DB::table('centre_commune_statics')->get();
$records = DB::table('u2_collecte_statique')->get();

$i = 0;
foreach ($records as $r) {
    if (isset($sources[$i])) {
        $s = $sources[$i];
        $up = DB::table('u2_collecte_statique')->where('id', $r->id)->update([
            'source_id' => $s->id,
            'centre_id' => $s->centre_id,
            'commune_id' => $s->commune_id,
            'month' => 3,
            'year' => 2026,
            'status' => 'signed' // Force visibility
        ]);
        echo "Updating R:{$r->id} S:{$s->id} C:{$s->centre_id} Result: $up\n";
        $i++;
    }
}
echo "Total updated: $i\n";
