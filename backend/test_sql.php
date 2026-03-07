<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$q = \App\Models\Unite\U2SrStatique::where('u2_sr_statique.unite_id', 1)
    ->select('u2_sr_statique.*')
    ->leftJoin('srs', function($join) {
        $join->on('u2_sr_statique.source_id', '=', 'srs.id')
             ->where('u2_sr_statique.source_level', '=', 'centre_sr');
    })
    ->leftJoin('centre_sr', 'srs.centre_sr_id', '=', 'centre_sr.id')
    ->addSelect('centre_sr.name as centre_name');

echo json_encode($q->get()->toArray(), JSON_PRETTY_PRINT);
