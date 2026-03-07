<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Sr;

$srId = 2;
$sr = Sr::find($srId);

if (!$sr) {
    echo "SR ID $srId NOT found.\n";
    exit;
}

echo "--- DATA FOR SR ID $srId ({$sr->name}) ---\n";
echo "Exploitations: " . $sr->exploitations()->count() . "\n";
echo "Costs: " . $sr->costs()->count() . "\n";
echo "Shutdowns: " . $sr->shutdowns()->count() . "\n";
echo "Pumps: " . $sr->pumps()->count() . "\n";

echo "\nListing Exploitations IDs: " . implode(', ', $sr->exploitations()->pluck('id')->toArray()) . "\n";
echo "Listing Costs IDs: " . implode(', ', $sr->costs()->pluck('id')->toArray()) . "\n";
echo "Listing Shutdowns IDs: " . implode(', ', $sr->shutdowns()->pluck('id')->toArray()) . "\n";
