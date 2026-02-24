<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('u2_sr_highlights', function (Blueprint $table) {
            $table->string('source_level')->default('centre_sr')->after('source_id');
            $table->string('source_table')->default('sr_highlights')->after('source_level');
            $table->text('rejection_reason')->nullable()->after('signature_token');
        });
    }

    public function down(): void
    {
        Schema::table('u2_sr_highlights', function (Blueprint $table) {
            $table->dropColumn(['source_level', 'source_table', 'rejection_reason']);
        });
    }
};
