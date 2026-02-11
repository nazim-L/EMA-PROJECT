<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Exploitation (Volumes & Energy) - Monthly
        Schema::create('sr_exploitations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sr_id')->constrained('srs')->onDelete('cascade');
            $table->integer('month');
            $table->year('year');
            
            $table->decimal('volume_releve_m3', 12, 2)->default(0);
            $table->decimal('dechets_extraits_m3', 10, 2)->default(0);
            $table->decimal('energie_kwh', 12, 2)->default(0);
            
            $table->timestamps();
            
            $table->unique(['sr_id', 'month', 'year']);
        });

        // 2. Coûts d'exploitation (Costs) - Monthly
        Schema::create('sr_costs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sr_id')->constrained('srs')->onDelete('cascade');
            $table->integer('month');
            $table->year('year');
            
            $table->decimal('cost_energy_da', 15, 2)->default(0);     // Electricity/Gas
            $table->decimal('cost_maintenance_da', 15, 2)->default(0); // Parts, repairs
            $table->decimal('cost_other_da', 15, 2)->default(0);       // Fuel, EPI, etc.
            
            $table->timestamps();
            
            $table->unique(['sr_id', 'month', 'year']);
        });

        // 3. Arrêts (Shutdowns) - Event based
        Schema::create('sr_shutdowns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sr_id')->constrained('srs')->onDelete('cascade');
            
            $table->dateTime('start_date');
            $table->dateTime('end_date')->nullable(); // Null if ongoing
            
            $table->string('reason'); // Motif
            $table->text('impact')->nullable();
            $table->text('actions_taken')->nullable();
            $table->date('estimated_restart_date')->nullable();
            
            $table->timestamps();
        });

        // 4. Faits Marquants (Highlights) - Monthly Synthesis per Centre SR
        Schema::create('sr_highlights', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_sr_id')->constrained('centre_sr')->onDelete('cascade');
            $table->integer('month');
            $table->year('year');
            
            // Storing lists of SR names or IDs as JSON for reporting
            $table->json('transferred_srs')->nullable();   // SR transférees
            $table->json('declassed_srs')->nullable();     // SR déclassées
            $table->json('relocated_srs')->nullable();     // SR délocalisées
            
            // Rehabilitation is more detailed
            $table->json('rehabilitation_data')->nullable(); // Array of {sr_name, organism, status}
            
            $table->timestamps();
            
            $table->unique(['centre_sr_id', 'month', 'year']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sr_highlights');
        Schema::dropIfExists('sr_shutdowns');
        Schema::dropIfExists('sr_costs');
        Schema::dropIfExists('sr_exploitations');
    }
};
