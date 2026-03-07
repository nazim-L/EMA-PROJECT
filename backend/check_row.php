<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$c = \App\Models\WeeklyCurative::latest('id')->first();
if ($c) {
    echo "ID: " . $c->id . "\n";
    echo "Nature: " . $c->nature_incident . "\n";
    echo "Mesures: " . $c->mesures_prises . "\n";
} else {
    echo "No curative records found.\n";
}
