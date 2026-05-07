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
        Schema::table('u2_couts_frais_sr', function (Blueprint $table) {
            $table->bigInteger('source_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('u2_couts_frais_sr', function (Blueprint $table) {
            $table->bigInteger('source_id')->nullable(false)->change();
        });
    }
};
