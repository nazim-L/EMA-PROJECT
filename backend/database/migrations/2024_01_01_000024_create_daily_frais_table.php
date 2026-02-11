<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_frais', function (Blueprint $table) {
            $table->id();
            $table->foreignId('daily_id')->constrained('centre_commune_daily')->onDelete('cascade');

            $table->decimal('frais_personnel_cadre', 15, 2)->default(0);
            $table->decimal('frais_personnel_maitrise', 15, 2)->default(0);
            $table->decimal('frais_personnel_execution', 15, 2)->default(0);
            
            $table->decimal('achats_materiels_materiaux', 15, 2)->default(0);
            $table->decimal('achats_pdr', 15, 2)->default(0);
            $table->decimal('achats_outillages', 15, 2)->default(0);
            $table->decimal('prestations_exterieures', 15, 2)->default(0);
            
            $table->decimal('carburants_lubrifiants', 15, 2)->default(0);
            $table->decimal('epi', 15, 2)->default(0);
            $table->decimal('location_sous_traitance', 15, 2)->default(0);
            $table->decimal('quincaillerie', 15, 2)->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_frais');
    }
};
