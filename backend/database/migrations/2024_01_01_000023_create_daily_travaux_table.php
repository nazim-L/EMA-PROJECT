<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_travaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('daily_id')->constrained('centre_commune_daily')->onDelete('cascade');

            $table->decimal('pose_conduites_ml', 10, 2)->default(0);
            $table->integer('regards_realises')->default(0);
            $table->integer('branchements_realises')->default(0);
            
            $table->json('nature_prestation')->nullable(); // Flexible SET
            $table->string('organisme')->nullable();
            $table->decimal('montant', 15, 2)->default(0); // DZD

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_travaux');
    }
};
