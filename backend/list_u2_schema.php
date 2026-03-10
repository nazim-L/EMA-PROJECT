<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $kernel->handle($request = Illuminate\Http\Request::capture());

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

$tables = DB::connection()->getDoctrineSchemaManager()->listTableNames();
$u2Tables = array_filter($tables, fn($n) => str_starts_with($n, 'u2_'));

$output = "";
foreach ($u2Tables as $table) {
    $output .= "TABLE: $table\n";
    $columns = Schema::getColumnListing($table);
    $output .= "COLUMNS: " . implode(', ', $columns) . "\n";
    $output .= str_repeat('-', 40) . "\n";
}
file_put_contents('u2_schema_report.txt', $output);
echo "Report generated in u2_schema_report.txt\n";
