<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('weekly_preventive', function (Blueprint $table) {
            $table->id();
            $table->foreignId('weekly_id')->constrained('centre_weekly')->onDelete('cascade');

            $table->string('wilaya_code')->nullable();
            $table->string('wilaya_name')->nullable();
            $table->integer('nb_communes')->default(0);

            // Aggregated Fields (Read-Only Logic)
            $table->decimal('lineaire_cure_ml', 10, 2)->default(0);
            $table->integer('nb_regards_cures')->default(0);
            $table->integer('nb_avaloirs_cures')->default(0);
            $table->decimal('caniveaux_cures_ml', 10, 2)->default(0);
            $table->decimal('dechets_evacues_m3', 10, 2)->default(0);

            // Manual Input
            $table->integer('nb_visites_ouvrages')->default(0);
            $table->integer('nb_cadres')->default(0);
            $table->integer('nb_agents')->default(0);
            $table->json('moyens_materiels')->nullable();
            $table->text('observations')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('weekly_preventive');
    }
};
