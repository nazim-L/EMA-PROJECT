<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_energie_sr', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Infrastructure Details
            $table->string('station_relevage_name');
            $table->string('sr_code')->nullable();

            // Energy Metrics
            $table->decimal('pmd_kw', 10, 2)->default(0);
            $table->decimal('energie_active_kwh', 12, 2)->default(0);
            $table->decimal('energie_reactive_kvarh', 12, 2)->default(0);
            $table->decimal('pma_kw', 10, 2)->default(0);
            $table->decimal('rapport_q_p', 8, 3)->default(0);
            $table->decimal('montant_facture_da', 15, 2)->default(0);
            $table->decimal('taux_consommation_kwh_m3', 10, 3)->default(0);

            // Period
            $table->integer('month');
            $table->year('year');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
            
            $table->unique(['unite_id', 'station_relevage_name', 'month', 'year'], 'u2_energy_sr_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_energie_sr');
    }
};
