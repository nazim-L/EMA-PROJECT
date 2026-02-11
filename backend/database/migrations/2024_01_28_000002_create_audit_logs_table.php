<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the audit_logs table for tracking critical changes in the system.
     * This provides full traceability for:
     * - Static infrastructure data modifications
     * - Daily/Weekly report submissions
     * - Points Noirs changes
     * 
     * Designed for compliance and security auditing.
     */
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('centre_id')->constrained()->onDelete('cascade');
            
            // Auditable Entity
            $table->string('model')->comment('Model class name (e.g., CentreCommuneStatic)');
            $table->unsignedBigInteger('model_id')->comment('ID of the audited record');
            
            // Action Type
            $table->enum('action', ['create', 'update', 'delete', 'submit', 'validate'])
                  ->comment('Type of action performed');
            
            // Change Tracking
            $table->json('old_values')->nullable()->comment('Previous values before change');
            $table->json('new_values')->nullable()->comment('New values after change');
            
            // Metadata for security
            $table->string('ip_address', 45)->nullable()->comment('IP address of the user');
            $table->text('user_agent')->nullable()->comment('Browser user agent');
            
            $table->timestamp('created_at')->comment('When the action occurred');
            
            // Indexes for efficient querying
            $table->index(['centre_id', 'created_at'], 'idx_centre_date');
            $table->index(['model', 'model_id'], 'idx_model');
            $table->index('action');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
