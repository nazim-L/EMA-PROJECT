<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$sources = DB::table('point_noirs')->get();
$records = DB::table('u2_points_noirs')->get();

$i = 0;
foreach ($records as $r) {
    if (isset($sources[$i])) {
        $s = $sources[$i];
        $up = DB::table('u2_points_noirs')->where('id', $r->id)->update([
            'source_id' => $s->id,
            'centre_id' => $s->centre_id,
            'commune_id' => $s->commune_id,
        ]);
        echo "Updating PN R:{$r->id} S:{$s->id} Result: $up\n";
        $i++;
    }
}
echo "Total PN updated: $i\n";
