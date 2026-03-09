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
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            // Add date_reference if missing
            if (!Schema::hasColumn('u2_couts_frais_centres', 'date_reference')) {
                $table->date('date_reference')->nullable()->after('source_id');
            }

            // Drop Monthly unique constraint
            // The name in the previous migration was 'u2_couts_unique_period'
            $sm = Schema::getConnection()->getDoctrineSchemaManager();
            $indexesFound = $sm->listTableIndexes('u2_couts_frais_centres');
            
            if (array_key_exists('u2_couts_unique_period', $indexesFound)) {
                $table->dropUnique('u2_couts_unique_period');
            }

            // Add Daily unique constraint
            if (!array_key_exists('u2_couts_unique_daily', $indexesFound)) {
                $table->unique(['unite_id', 'centre_id', 'date_reference'], 'u2_couts_unique_daily');
            }

            // Optional: Index for filtering
            if (!array_key_exists('u2_couts_date_ref_idx', $indexesFound)) {
                $table->index(['date_reference'], 'u2_couts_date_ref_idx');
            }
        });
    }

    public function down(): void
    {
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            $table->dropUnique('u2_couts_unique_daily');
            $table->dropIndex('u2_couts_date_ref_idx');
            $table->dropColumn('date_reference');
            
            // Restore monthly unique if needed, but usually down is for rollback
            $table->unique(['unite_id', 'centre_id', 'year', 'month'], 'u2_couts_unique_period');
        });
    }
};
