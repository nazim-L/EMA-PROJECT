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
            'u2_collecte_daily',
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_sr_arrets',
            'u2_sr_highlights'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->foreignId('centre_id')->nullable()->after('unite_id')->constrained('centres')->onDelete('set null');
                $table->foreignId('commune_id')->nullable()->after('centre_id')->constrained('communes')->onDelete('set null');
            });
        }
    }

    public function down(): void
    {
        $tables = [
            'u2_collecte_daily',
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_sr_arrets',
            'u2_sr_highlights'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                // Determine constraint names (Laravel default is table_column_foreign)
                $table->dropForeign(['centre_id']);
                $table->dropForeign(['commune_id']);
                $table->dropColumn(['centre_id', 'commune_id']);
            });
        }
    }
};
