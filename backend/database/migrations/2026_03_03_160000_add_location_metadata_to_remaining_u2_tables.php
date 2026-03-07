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
            'u2_collecte_statique',
            'u2_points_noirs'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                // Check if columns exist first to prevent errors
                if (!Schema::hasColumn($table->getTable(), 'centre_id')) {
                    $table->foreignId('centre_id')->nullable()->after('unite_id')->constrained('centres')->onDelete('set null');
                }
                if (!Schema::hasColumn($table->getTable(), 'commune_id')) {
                    $table->foreignId('commune_id')->nullable()->after('centre_id')->constrained('communes')->onDelete('set null');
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
            'u2_collecte_statique',
            'u2_points_noirs'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) use ($tableName) {
                if (Schema::hasColumn($tableName, 'centre_id')) {
                    $table->dropForeign([$tableName . '_centre_id_foreign']); // Use probable constraint name or array
                    $table->dropColumn('centre_id');
                }
                if (Schema::hasColumn($tableName, 'commune_id')) {
                    $table->dropForeign([$tableName . '_commune_id_foreign']);
                    $table->dropColumn('commune_id');
                }
            });
        }
    }
};
