<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$c = \App\Models\CentreWeekly::find(3);
if ($c) {
    echo "ID: " . $c->id . "\n";
    echo "Week_start: " . $c->week_start . "\n";
    if ($c->curative) {
        echo "Nature: " . $c->curative->nature_incident . "\n";
        echo "Mesures: " . $c->curative->mesures_prises . "\n";
    }
}
