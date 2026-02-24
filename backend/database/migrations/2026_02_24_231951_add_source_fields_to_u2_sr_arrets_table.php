<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('u2_sr_arrets', function (Blueprint $table) {
            // Add source tracking fields required by U2SubmissionService
            $table->string('source_level')->default('centre_sr')->after('u2_sr_statique_id');
            $table->string('source_table')->default('sr_shutdowns')->after('source_level');
            $table->bigInteger('rejection_reason')->nullable()->after('signature_token');
        });
    }

    public function down(): void
    {
        Schema::table('u2_sr_arrets', function (Blueprint $table) {
            $table->dropColumn(['source_level', 'source_table', 'rejection_reason']);
        });
    }
};
