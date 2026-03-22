<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\Hash;

$hash = '$2y$12$CAE7QVkavILTk3jVyBzQnOE2KBmk8v/Zs/T5P3noycWg1e6dHZVjy';
$password = 'password123';

if (Hash::check($password, $hash)) {
    echo "Hash verification: SUCCESS\n";
} else {
    echo "Hash verification: FAILED\n";
}
