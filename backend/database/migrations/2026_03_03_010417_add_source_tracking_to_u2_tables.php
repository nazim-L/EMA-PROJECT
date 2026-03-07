<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $tables = [
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_sr_arrets',
            'u2_sr_exploitation',
            'u2_sr_highlights',
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (!Schema::hasColumn($tableName, 'source_level')) {
                    $table->enum('source_level', ['centre', 'centre_sr'])->after('unite_id')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'source_table')) {
                    $table->string('source_table')->after('source_level')->nullable();
                }
                if (!Schema::hasColumn($tableName, 'source_id')) {
                    $table->bigInteger('source_id')->after('source_table')->nullable();
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $tables = [
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_sr_arrets',
            'u2_sr_exploitation',
            'u2_sr_highlights',
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropColumn(['source_level', 'source_table']);
                // Note: Not dropping source_id as some tables had it before
            });
        }
    }
};
