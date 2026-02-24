<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_couts_effectifs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Breakdowns by Site
            $table->integer('effectif_siege')->default(0);
            $table->integer('effectif_step')->default(0);
            $table->integer('effectif_centres')->default(0);
            $table->integer('effectif_sr')->default(0);
            
            // Breakdowns by Category (Aggregated or specific)
            $table->integer('nb_cadre')->default(0);
            $table->integer('nb_maitrise')->default(0);
            $table->integer('nb_execution')->default(0);

            // Special Categories
            $table->integer('nb_daip')->default(0);
            $table->integer('nb_cta')->default(0);

            $table->integer('total_effectif')->virtualAs('effectif_siege + effectif_step + effectif_centres + effectif_sr');

            // Period
            $table->integer('month');
            $table->year('year');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
            
            $table->unique(['unite_id', 'month', 'year'], 'u2_couts_effectif_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_couts_effectifs');
    }
};
