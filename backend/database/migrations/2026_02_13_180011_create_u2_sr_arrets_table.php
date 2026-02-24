<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_sr_arrets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            $table->foreignId('u2_sr_statique_id')->constrained('u2_sr_statique')->onDelete('cascade');
            
            // Source Identification
            $table->bigInteger('source_id');

            // Data Fields
            $table->string('nom_sr');
            $table->string('localisation')->nullable();
            $table->dateTime('date_arret');
            $table->string('motifs');
            $table->text('impact')->nullable();
            $table->text('actions_entreprises')->nullable();
            $table->date('date_previsionnelle_remise')->nullable();

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['unite_id', 'date_arret']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_sr_arrets');
    }
};
