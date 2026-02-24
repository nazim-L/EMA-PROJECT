<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_couts_frais_sr', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Site Details
            $table->string('sr_name');
            $table->bigInteger('source_id'); // ID in sr_costs or equivalent

            // Cost Fields
            $table->decimal('cost_personnel_da', 15, 2)->default(0); // Completed by Unit
            $table->decimal('cost_energy_da', 15, 2)->default(0);    // From Source
            $table->decimal('cost_maintenance_da', 15, 2)->default(0); // From Source
            $table->decimal('cost_other_da', 15, 2)->default(0);       // From Source

            // Detailed breakdowns
            $table->decimal('cadre_da', 15, 2)->default(0);
            $table->decimal('maitrise_da', 15, 2)->default(0);
            $table->decimal('execution_da', 15, 2)->default(0);

            $table->decimal('total_da', 15, 2)->virtualAs('cost_personnel_da + cost_energy_da + cost_maintenance_da + cost_other_da');

            // Period
            $table->integer('month');
            $table->year('year');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
            
            $table->unique(['unite_id', 'sr_name', 'month', 'year'], 'u2_couts_sr_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_couts_frais_sr');
    }
};
