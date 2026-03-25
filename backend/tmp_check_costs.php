<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();
$tables = ['u2_couts_frais_centre', 'u2_couts_frais_sr', 'u2_couts_frais_step'];
$out = "";
foreach($tables as $t) {
    $out .= "TABLE: $t\n";
    foreach (Schema::getColumnListing($t) as $c) {
        $out .= "- $c\n";
    }
    $out .= "\n";
}
file_put_contents('cost_cols.txt', $out);
