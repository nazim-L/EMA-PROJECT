<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_couts_frais_step', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Site Details
            $table->string('step_name');
            $table->string('step_code')->nullable();

            // Cost Fields
            $table->decimal('cost_personnel_da', 15, 2)->default(0);
            $table->decimal('cost_energy_da', 15, 2)->default(0);
            $table->decimal('cost_maintenance_da', 15, 2)->default(0);
            $table->decimal('cost_chemicals_da', 15, 2)->default(0);
            $table->decimal('cost_other_da', 15, 2)->default(0);

            // Detailed breakdowns (Mirrored from requirements)
            $table->decimal('cadre_da', 15, 2)->default(0);
            $table->decimal('maitrise_da', 15, 2)->default(0);
            $table->decimal('execution_da', 15, 2)->default(0);

            $table->decimal('total_da', 15, 2)->virtualAs('cost_personnel_da + cost_energy_da + cost_maintenance_da + cost_chemicals_da + cost_other_da');

            // Period
            $table->integer('month');
            $table->year('year');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
            
            $table->unique(['unite_id', 'step_name', 'month', 'year'], 'u2_couts_step_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_couts_frais_step');
    }
};
