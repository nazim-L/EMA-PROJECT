<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Users ===" . PHP_EOL;
$users = \App\Models\User::all();
foreach ($users as $u) {
    echo "ID: {$u->id} | email: {$u->email} | role: {$u->role} | unite_id: " . ($u->unite_id ?? 'NULL') . " | centre_id: " . ($u->centre_id ?? 'NULL') . PHP_EOL;
}

echo PHP_EOL . "=== Unites ===" . PHP_EOL;
$unites = \App\Models\Unite::all();
foreach ($unites as $u) {
    echo "ID: {$u->id} | name: {$u->name}" . PHP_EOL;
}

echo PHP_EOL . "=== Centres ===" . PHP_EOL;
$centres = \App\Models\Centre::all();
foreach ($centres as $c) {
    echo "ID: {$c->id} | name: {$c->name} | unite_id: " . ($c->unite_id ?? 'NULL') . PHP_EOL;
}

echo PHP_EOL . "=== Communes ===" . PHP_EOL;
$communes = \App\Models\Commune::all();
foreach ($communes as $c) {
    echo "ID: {$c->id} | name: {$c->name} | centre_id: {$c->centre_id}" . PHP_EOL;
}

echo PHP_EOL . "=== L1 centre_commune_statics ===" . PHP_EOL;
$statics = \DB::table('centre_commune_statics')->get();
foreach ($statics as $s) {
    echo "ID: {$s->id} | centre_id: {$s->centre_id} | commune_id: {$s->commune_id} | pop: {$s->population_raccordee}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_collecte_statique ===" . PHP_EOL;
$u2stats = \DB::table('u2_collecte_statique')->get();
foreach ($u2stats as $s) {
    echo "ID: {$s->id} | unite_id: {$s->unite_id} | centre_id: " . ($s->centre_id ?? 'NULL') . " | commune_id: " . ($s->commune_id ?? 'NULL') . " | status: {$s->status} | pop: {$s->population_raccordee}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_collecte_daily ===" . PHP_EOL;
$u2daily = \DB::table('u2_collecte_daily')->get();
foreach ($u2daily as $d) {
    echo "ID: {$d->id} | unite_id: {$d->unite_id} | centre_id: " . ($d->centre_id ?? 'NULL') . " | commune_id: " . ($d->commune_id ?? 'NULL') . " | status: {$d->status}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_collecte_travaux ===" . PHP_EOL;
$u2trav = \DB::table('u2_collecte_travaux')->get();
foreach ($u2trav as $t) {
    echo "ID: {$t->id} | unite_id: {$t->unite_id} | centre_id: " . ($t->centre_id ?? 'NULL') . " | commune_id: " . ($t->commune_id ?? 'NULL') . " | status: {$t->status}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_weekly_preventive ===" . PHP_EOL;
$u2wp = \DB::table('u2_weekly_preventive')->get();
foreach ($u2wp as $w) {
    echo "ID: {$w->id} | unite_id: {$w->unite_id} | centre_id: " . ($w->centre_id ?? 'NULL') . " | commune_id: " . ($w->commune_id ?? 'NULL') . " | status: {$w->status}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_weekly_curative ===" . PHP_EOL;
$u2wc = \DB::table('u2_weekly_curative')->get();
foreach ($u2wc as $w) {
    echo "ID: {$w->id} | unite_id: {$w->unite_id} | centre_id: " . ($w->centre_id ?? 'NULL') . " | commune_id: " . ($w->commune_id ?? 'NULL') . " | status: {$w->status}" . PHP_EOL;
}

echo PHP_EOL . "=== L2 u2_points_noirs ===" . PHP_EOL;
$u2pn = \DB::table('u2_points_noirs')->get();
foreach ($u2pn as $p) {
    echo "ID: {$p->id} | unite_id: {$p->unite_id} | centre_id: " . ($p->centre_id ?? 'NULL') . " | commune_id: " . ($p->commune_id ?? 'NULL') . " | status: {$p->status}" . PHP_EOL;
}
