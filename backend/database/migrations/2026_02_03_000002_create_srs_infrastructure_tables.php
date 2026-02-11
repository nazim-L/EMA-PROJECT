<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Stations de Relevage
        Schema::create('srs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_sr_id')->constrained('centre_sr')->onDelete('cascade');
            $table->string('code')->unique(); // Unique identifier for the station
            $table->string('name');
            $table->string('commune');
            $table->string('location')->nullable(); // GPS or address
            
            // Technical Specs
            $table->decimal('capacity_nominal_m3h', 8, 2)->nullable();
            $table->decimal('hmt_m', 8, 2)->nullable();
            $table->decimal('power_installed_kw', 8, 2)->nullable();
            $table->integer('number_of_pumps')->default(1);
            
            $table->timestamps();
        });

        // Pumps Configuration (N+1 logic)
        Schema::create('sr_pumps', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sr_id')->constrained('srs')->onDelete('cascade');
            $table->string('reference')->nullable(); // Pump S/N or Reference
            $table->decimal('power_kw', 8, 2)->nullable();
            $table->decimal('flow_rate_m3h', 8, 2)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sr_pumps');
        Schema::dropIfExists('srs');
    }
};
