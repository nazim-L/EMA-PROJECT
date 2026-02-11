<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds digital signature fields to daily and weekly reports.
     * This makes reports legally traceable and immutable after submission.
     * 
     * Signature hash is generated using SHA-256 based on:
     * - User ID
     * - Centre ID
     * - Report date
     * - Submission timestamp
     */
    public function up(): void
    {
        // Add signature fields to centre_commune_daily
        Schema::table('centre_commune_daily', function (Blueprint $table) {
            $table->foreignId('submitted_by')->nullable()->constrained('users')->onDelete('set null')
                  ->comment('User who submitted the report');
            $table->timestamp('submitted_at')->nullable()
                  ->comment('When the report was officially submitted');
            $table->string('signature_hash', 64)->nullable()
                  ->comment('SHA-256 hash for digital signature');
            
            $table->index('signature_hash');
            $table->index('submitted_at');
        });

        // Add signature fields to centre_weekly
        Schema::table('centre_weekly', function (Blueprint $table) {
            $table->foreignId('submitted_by')->nullable()->constrained('users')->onDelete('set null')
                  ->comment('User who submitted the weekly report');
            $table->timestamp('submitted_at')->nullable()
                  ->comment('When the weekly report was officially submitted');
            $table->string('signature_hash', 64)->nullable()
                  ->comment('SHA-256 hash for digital signature');
            
            $table->index('signature_hash');
            $table->index('submitted_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('centre_commune_daily', function (Blueprint $table) {
            $table->dropForeign(['submitted_by']);
            $table->dropIndex(['signature_hash']);
            $table->dropIndex(['submitted_at']);
            $table->dropColumn(['submitted_by', 'submitted_at', 'signature_hash']);
        });

        Schema::table('centre_weekly', function (Blueprint $table) {
            $table->dropForeign(['submitted_by']);
            $table->dropIndex(['signature_hash']);
            $table->dropIndex(['submitted_at']);
            $table->dropColumn(['submitted_by', 'submitted_at', 'signature_hash']);
        });
    }
};
