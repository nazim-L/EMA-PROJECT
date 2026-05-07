<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== U2CollecteDaily ===\n";
$daily = \App\Models\Unite\U2CollecteDaily::select('id','centre_id','commune_id','date_reference')->get();
echo "Count: " . $daily->count() . "\n";
foreach ($daily as $d) {
    echo "  ID:{$d->id} centre_id:{$d->centre_id} commune_id:{$d->commune_id} date:{$d->date_reference}\n";
}

echo "\n=== U2CollecteTravaux ===\n";
$trav = \App\Models\Unite\U2CollecteTravaux::select('id','centre_id','commune_id','date_reference')->get();
echo "Count: " . $trav->count() . "\n";
foreach ($trav as $t) {
    echo "  ID:{$t->id} centre_id:{$t->centre_id} commune_id:{$t->commune_id} date:{$t->date_reference}\n";
}

echo "\n=== Centres ===\n";
$centres = \App\Models\Centre::with('communes')->get();
foreach ($centres as $c) {
    $communeNames = $c->communes->pluck('name', 'id')->toArray();
    echo "  Centre ID:{$c->id} name:{$c->name} => communes: " . json_encode($communeNames) . "\n";
}

echo "\n=== Today's date: " . now()->format('Y-m-d') . " ===\n";
