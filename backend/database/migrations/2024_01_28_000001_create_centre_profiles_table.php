<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the centre_profiles table to store onboarding state and localization data.
     * This table maintains a 1:1 relationship with centres and tracks:
     * - Onboarding completion status
     * - GPS coordinates and address
     * - Validation timestamps
     */
    public function up(): void
    {
        Schema::create('centre_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_id')->unique()->constrained()->onDelete('cascade');
            
            // Onboarding State
            $table->boolean('onboarding_completed')->default(false);
            $table->timestamp('onboarding_completed_at')->nullable();
            $table->foreignId('onboarding_completed_by')->nullable()->constrained('users')->onDelete('set null');
            
            // GPS Localization
            $table->decimal('latitude', 10, 8)->nullable()->comment('GPS latitude coordinate');
            $table->decimal('longitude', 11, 8)->nullable()->comment('GPS longitude coordinate');
            $table->string('address')->nullable()->comment('Physical address of the centre');
            $table->timestamp('localization_validated_at')->nullable();
            
            $table->timestamps();
            
            // Indexes for performance
            $table->index('onboarding_completed');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('centre_profiles');
    }
};
