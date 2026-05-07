<?php
// Check Unite ID mismatch
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Unite\U2CollecteDaily;
use App\Models\Unite;

$user = User::where('email', 'unitetst@gmail.com')->first();
echo "User unite_id: " . ($user ? $user->unite_id : 'N/A') . "\n";

$firstUnite = Unite::first();
echo "First Unite ID: " . ($firstUnite ? $firstUnite->id : 'N/A') . "\n";

$sampleRecord = U2CollecteDaily::first();
echo "Sample U2CollecteDaily unite_id: " . ($sampleRecord ? $sampleRecord->unite_id : 'N/A') . "\n";

$totalRecordsForUserUnite = U2CollecteDaily::where('unite_id', $user->unite_id)->count();
echo "U2CollecteDaily records for user unite_id: " . $totalRecordsForUserUnite . "\n";

$totalRecordsOverall = U2CollecteDaily::count();
echo "Total U2CollecteDaily records overall: " . $totalRecordsOverall . "\n";

