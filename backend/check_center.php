<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$c = \App\Models\CentreWeekly::find(3);
if ($c) {
    echo "wilaya: " . $c->wilaya_name . "\n";
    echo "center: " . $c->centre_id . "\n";
    if ($c->curative) {
        echo "curative_wilaya: " . $c->curative->wilaya_name . "\n";
    }
}
