<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle(
    $request = Illuminate\Http\Request::capture()
);

use Illuminate\Support\Facades\DB;

$data = DB::table('u2_collecte_statique')->get();
echo "Count: " . count($data) . "\n";
foreach ($data as $r) {
    echo "ID: {$r->id} | Unite: {$r->unite_id} | Month: " . ($r->month ?? 'NULL') . " | Year: " . ($r->year ?? 'NULL') . " | Centre: " . ($r->centre_id ?? 'NULL') . "\n";
}
