<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_maintenance_bilan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Data Fields
            $table->string('step_sr_name'); // Target infrastructure
            $table->string('ouvrage')->nullable();
            $table->string('lieu_intervention')->nullable();
            $table->string('designation_operation')->nullable();
            $table->enum('nature_intervention', ['preventive', 'curative'])->default('preventive');
            $table->text('causes')->nullable();
            $table->decimal('couts_directs_da', 15, 2)->default(0);
            $table->text('observations')->nullable();
            
            // Period
            $table->integer('month');
            $table->year('year');

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
            
            $table->index(['unite_id', 'year', 'month']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_maintenance_bilan');
    }
};
