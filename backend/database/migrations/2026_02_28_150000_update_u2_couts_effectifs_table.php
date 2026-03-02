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
        Schema::table('u2_couts_effectifs', function (Blueprint $table) {
            // Add type to distinguish between ONA Staff, DAIP, CTA
            $table->string('type')->default('permanent')->after('unite_id'); // permanent, daip, cta

            // Detailed breakdowns (removing old aggregated ones)
            $table->dropColumn([
                'effectif_siege', 'effectif_step', 'effectif_centres', 'effectif_sr',
                'nb_cadre', 'nb_maitrise', 'nb_execution', 'nb_daip', 'nb_cta', 'total_effectif'
            ]);
        });

        Schema::table('u2_couts_effectifs', function (Blueprint $table) {
            // Siège
            $table->integer('siege_cadre')->default(0);
            $table->integer('siege_maitrise')->default(0);
            $table->integer('siege_execution')->default(0);

            // STEP
            $table->integer('step_cadre')->default(0);
            $table->integer('step_maitrise')->default(0);
            $table->integer('step_execution')->default(0);

            // Centres
            $table->integer('centres_cadre')->default(0);
            $table->integer('centres_maitrise')->default(0);
            $table->integer('centres_execution')->default(0);

            // SR
            $table->integer('sr_cadre')->default(0);
            $table->integer('sr_maitrise')->default(0);
            $table->integer('sr_execution')->default(0);

            // Virtual total for the row
            $table->integer('total_row')->virtualAs(
                'siege_cadre + siege_maitrise + siege_execution + 
                 step_cadre + step_maitrise + step_execution + 
                 centres_cadre + centres_maitrise + centres_execution + 
                 sr_cadre + sr_maitrise + sr_execution'
            );

            // Update unique constraint to include type
            $table->dropUnique('u2_couts_effectif_unique');
            $table->unique(['unite_id', 'month', 'year', 'type'], 'u2_effectifs_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('u2_couts_effectifs', function (Blueprint $table) {
            $table->dropUnique('u2_effectifs_unique');
            $table->dropColumn([
                'type', 'total_row',
                'siege_cadre', 'siege_maitrise', 'siege_execution',
                'step_cadre', 'step_maitrise', 'step_execution',
                'centres_cadre', 'centres_maitrise', 'centres_execution',
                'sr_cadre', 'sr_maitrise', 'sr_execution'
            ]);
            
            // Restore legacy columns if needed for rollback
            $table->integer('effectif_siege')->default(0);
            $table->integer('effectif_step')->default(0);
            $table->integer('effectif_centres')->default(0);
            $table->integer('effectif_sr')->default(0);
            $table->integer('nb_cadre')->default(0);
            $table->integer('nb_maitrise')->default(0);
            $table->integer('nb_execution')->default(0);
            $table->integer('nb_daip')->default(0);
            $table->integer('nb_cta')->default(0);
            $table->integer('total_effectif')->virtualAs('effectif_siege + effectif_step + effectif_centres + effectif_sr');
            
            $table->unique(['unite_id', 'month', 'year'], 'u2_couts_effectif_unique');
        });
    }
};
