<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_sr_diagnostics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            $table->foreignId('u2_sr_statique_id')->constrained('u2_sr_statique')->onDelete('cascade');
            
            // Data Fields
            $table->string('nom_sr'); // Redundant for easy search
            $table->string('commune')->nullable();
            $table->string('adresse')->nullable();
            $table->string('ouvrage')->nullable();
            $table->string('equipement')->nullable();
            $table->integer('quantite')->default(0);
            $table->string('caracteristiques_marque')->nullable();
            $table->text('etat_detaille')->nullable();

            // Validation Workflow (internal Unit entry)
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            
            $table->timestamps();
            
            $table->index(['unite_id', 'u2_sr_statique_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_sr_diagnostics');
    }
};
