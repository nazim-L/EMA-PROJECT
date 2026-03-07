<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$roles = \App\Models\Role::all()->map(fn($r) => ['name' => $r->name, 'slug' => $r->slug]);
echo json_encode($roles, JSON_PRETTY_PRINT);
