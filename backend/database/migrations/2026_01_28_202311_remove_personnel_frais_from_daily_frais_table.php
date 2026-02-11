<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('daily_frais', function (Blueprint $table) {
            $table->dropColumn(['frais_personnel_cadre', 'frais_personnel_maitrise', 'frais_personnel_execution']);
        });
    }

    public function down(): void
    {
        Schema::table('daily_frais', function (Blueprint $table) {
            $table->decimal('frais_personnel_cadre', 15, 2)->default(0);
            $table->decimal('frais_personnel_maitrise', 15, 2)->default(0);
            $table->decimal('frais_personnel_execution', 15, 2)->default(0);
        });
    }
};
