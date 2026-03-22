<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use App\Models\Role;
use Illuminate\Support\Facades\Hash;

$role = Role::where('slug', 'dg_admin')->first();
if (!$role) {
    echo "DG ROLE NOT FOUND\n";
    exit;
}

$user = User::updateOrCreate(
    ['email' => 'dg-test@ona.dz'],
    ['name' => 'DG Test', 'password' => Hash::make('test1234'), 'role_id' => $role->id, 'is_active' => true]
);

echo "Test User created: dg-test@ona.dz / test1234\n";
