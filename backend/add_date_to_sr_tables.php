<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "Starting DB modification for SR Daily data...\n";

$tables = ['u2_sr_exploitation', 'u2_sr_highlights'];

foreach ($tables as $table) {
    if (Schema::hasTable($table)) {
        if (!Schema::hasColumn($table, 'date')) {
            echo "Adding 'date' column to $table...\n";
            Schema::table($table, function (Blueprint $table) {
                $table->date('date')->nullable()->after('source_id');
            });
            
            // Populate date from year/month if they exist
            if (Schema::hasColumn($table, 'year') && Schema::hasColumn($table, 'month')) {
                echo "Populating 'date' from year/month for $table...\n";
                DB::statement("UPDATE $table SET date = STR_TO_DATE(CONCAT(year, '-', month, '-01'), '%Y-%m-%d') WHERE date IS NULL");
            }
        } else {
            echo "'date' column already exists in $table.\n";
        }
    } else {
        echo "Table $table not found.\n";
    }
}

echo "Done!\n";
