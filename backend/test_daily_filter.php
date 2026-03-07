<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Unite\U2CollecteDaily;
use Illuminate\Http\Request;

// 1. Check existing dates in DB
$dates = \Illuminate\Support\Facades\DB::table('u2_collecte_daily')
    ->select('date_reference')
    ->distinct()
    ->pluck('date_reference');

echo "Available dates in DB: " . implode(', ', $dates->toArray()) . "\n\n";

if ($dates->isEmpty()) {
    echo "No data to test with!\n";
    exit;
}

$testDate = $dates->first();
echo "Testing with date: $testDate\n";

// Mock a request
$request = new Request(['date' => $testDate]);

// Simulate the logic in U2ConsolidationController@index
$modelClass = 'U2CollecteDaily';
$fullModelClass = "App\\Models\\Unite\\" . $modelClass;
$tableName = (new $fullModelClass)->getTable();

// Simple check for simulation
$query = $fullModelClass::query();
if ($request->has('date') && $request->date !== '') {
    if (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date')) {
        $query->where($tableName . '.date', $request->date);
    } elseif (\Illuminate\Support\Facades\Schema::hasColumn($tableName, 'date_reference')) {
        $query->where($tableName . '.date_reference', $request->date);
    }
}

$results = $query->get();
echo "Results found for $testDate: " . $results->count() . "\n";

// Test with a random date that doesn't exist
$fakeDate = '1999-01-01';
echo "Testing with fake date: $fakeDate\n";
$query2 = $fullModelClass::query();
$query2->where($tableName . '.date_reference', $fakeDate);
$results2 = $query2->get();
echo "Results found for $fakeDate: " . $results2->count() . "\n";
