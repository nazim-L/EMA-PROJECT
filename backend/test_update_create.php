<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

DB::table('users')->where('email', 'test999@gmail.com')->delete();

$u = \App\Models\User::updateOrCreate(['email' => 'test999@gmail.com'], [
    'name' => 'Test 999',
    'password' => 'password',
    'is_active' => true,
    'role_id' => 1,
]);

echo "Created User ID: " . $u->id . "\n";
echo "Password hash model: " . $u->password . "\n";
echo "DB raw hash: " . DB::table('users')->where('id', $u->id)->value('password') . "\n";
echo "Check: " . (\Illuminate\Support\Facades\Hash::check('password', DB::table('users')->where('id', $u->id)->value('password')) ? 'SUCCESS' : 'FAILED') . "\n";

// NOW RUN IT A SECOND TIME!
// This mimics replacing the seeder without dropping 'users' first, or running updateOrCreate when user exists.
$u2 = \App\Models\User::updateOrCreate(['email' => 'test999@gmail.com'], [
    'name' => 'Test 999',
    'password' => 'password',
    'is_active' => true,
    'role_id' => 1,
]);

echo "Run 2 Check: " . (\Illuminate\Support\Facades\Hash::check('password', DB::table('users')->where('id', $u2->id)->value('password')) ? 'SUCCESS' : 'FAILED') . "\n";
