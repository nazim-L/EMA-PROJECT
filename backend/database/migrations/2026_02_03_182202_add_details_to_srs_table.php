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
        Schema::table('srs', function (Blueprint $table) {
            $table->string('type_pompage')->nullable();
            $table->string('destination_eaux')->nullable();
            $table->string('impact')->nullable();
            $table->year('annee_mise_service')->nullable();
            $table->year('annee_transfert_ona')->nullable();
            $table->string('etat')->default('En service');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('srs', function (Blueprint $table) {
            $table->dropColumn([
                'type_pompage',
                'destination_eaux',
                'impact',
                'annee_mise_service',
                'annee_transfert_ona',
                'etat'
            ]);
        });
    }
};
