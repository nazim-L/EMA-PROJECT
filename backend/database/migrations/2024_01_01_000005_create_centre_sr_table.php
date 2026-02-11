<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('centre_sr', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('restrict');
            $table->string('name');
            $table->string('code')->unique();
            $table->string('localisation')->nullable();
            $table->year('annee_mise_service')->nullable();
            $table->year('annee_transfert_ona')->nullable();
            $table->string('etat_sr', 50)->nullable();
            $table->string('type_pompage', 50)->nullable();
            $table->string('destination_eaux')->nullable();
            $table->string('impact')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('centre_sr');
    }
};
