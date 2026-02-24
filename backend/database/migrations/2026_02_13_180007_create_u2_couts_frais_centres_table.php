<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_couts_frais_centres', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Identification
            $table->bigInteger('centre_id');
            $table->bigInteger('source_id'); // ID in daily_frais
            $table->date('date_reference');

            // 1. Costs from Centre
            $table->decimal('cost_maintenance_da', 15, 2)->default(0);
            $table->decimal('cost_other_da', 15, 2)->default(0);

            // 2. Costs Completed by Unit
            $table->decimal('cost_personnel_da', 15, 2)->default(0); // Filled at L2
            $table->decimal('cost_energy_da', 15, 2)->default(0);    // Filled at L2
            
            // Detailed breakdowns (Mirrored from L1)
            $table->decimal('cadre_da', 15, 2)->default(0);
            $table->decimal('maitrise_da', 15, 2)->default(0);
            $table->decimal('execution_da', 15, 2)->default(0);
            
            $table->decimal('total_da', 15, 2)->virtualAs('cost_personnel_da + cost_energy_da + cost_maintenance_da + cost_other_da');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            
            $table->index(['unite_id', 'date_reference']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_couts_frais_centres');
    }
};
