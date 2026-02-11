<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('centre_commune_statics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_id')->constrained('centres')->onDelete('cascade');
            $table->foreignId('commune_id')->constrained('communes')->onDelete('cascade');
            
            $table->string('secteur_assainissement')->nullable();
            $table->integer('population_raccordee')->unsigned()->default(0);
            $table->integer('population_totale')->unsigned()->default(0);
            $table->decimal('taux_raccordement', 5, 2)->default(0); // Calculated
            $table->integer('nombre_abonnes')->unsigned()->default(0);
            $table->integer('nombre_regards')->unsigned()->default(0);
            $table->integer('nombre_avaloirs')->unsigned()->default(0);
            $table->integer('nombre_fosses')->unsigned()->default(0);
            $table->integer('nombre_fosses_septiques')->unsigned()->default(0);
            $table->integer('nombre_dvo')->unsigned()->default(0);
            $table->decimal('longueur_canalisations_visitable', 10, 2)->default(0);
            $table->decimal('longueur_canalisations_non_visitable', 10, 2)->default(0);
            $table->decimal('lineaire_gere_km', 10, 2)->default(0);

            $table->timestamps();
            
            $table->unique(['centre_id', 'commune_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('centre_commune_statics');
    }
};
