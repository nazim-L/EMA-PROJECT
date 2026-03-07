<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

$count = DB::table('centre_commune_statics')->count();
echo "Total Records in centre_commune_statics: $count\n";

if ($count > 0) {
    $records = DB::table('centre_commune_statics')->take(10)->get();
    foreach ($records as $r) {
        echo "ID: {$r->id} | Centre ID: {$r->centre_id} | Commune ID: {$r->commune_id}\n";
    }
}
