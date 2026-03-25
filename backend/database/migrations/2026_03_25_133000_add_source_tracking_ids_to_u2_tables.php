<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tables tied to L1 Centre (Level 1)
        $centreTables = [
            'u2_collecte_statique',
            'u2_collecte_daily',
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_points_noirs',
            'u2_couts_frais_centres',
            'u2_couts_frais_step',
            'u2_energie_step'
        ];

        foreach ($centreTables as $tableName) {
            if (Schema::hasTable($tableName) && !Schema::hasColumn($tableName, 'centre_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->foreignId('centre_id')->nullable()->after('unite_id')->constrained('centres')->onDelete('set null');
                });
            }
        }

        // 2. Tables tied to L1 Centre SR (Station de Relevage)
        $centreSrTables = [
            'u2_sr_statique',
            'u2_sr_exploitation',
            'u2_sr_arrets',
            'u2_sr_highlights',
            'u2_sr_diagnostics',
            'u2_couts_frais_sr',
            'u2_energie_sr'
        ];

        foreach ($centreSrTables as $tableName) {
            if (Schema::hasTable($tableName) && !Schema::hasColumn($tableName, 'centre_sr_id')) {
                Schema::table($tableName, function (Blueprint $table) {
                    $table->foreignId('centre_sr_id')->nullable()->after('unite_id')->constrained('centre_sr')->onDelete('set null');
                });
            }
        }
    }

    public function down(): void
    {
        $centreTables = [
            'u2_collecte_statique',
            'u2_collecte_daily',
            'u2_collecte_travaux',
            'u2_weekly_preventive',
            'u2_weekly_curative',
            'u2_points_noirs',
            'u2_couts_frais_centres',
            'u2_couts_frais_step',
            'u2_energie_step'
        ];

        foreach ($centreTables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'centre_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->dropForeign([$tableName . '_centre_id_foreign']); // Laravel usually names it like this
                    $table->dropColumn('centre_id');
                });
            }
        }

        $centreSrTables = [
            'u2_sr_statique',
            'u2_sr_exploitation',
            'u2_sr_arrets',
            'u2_sr_highlights',
            'u2_sr_diagnostics',
            'u2_couts_frais_sr',
            'u2_energie_sr'
        ];

        foreach ($centreSrTables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'centre_sr_id')) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                    $table->dropForeign([$tableName . '_centre_sr_id_foreign']);
                    $table->dropColumn('centre_sr_id');
                });
            }
        }
    }
};
