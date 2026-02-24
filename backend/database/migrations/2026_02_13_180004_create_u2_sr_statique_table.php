<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_sr_statique', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Tracking
            $table->enum('source_level', ['centre', 'centre_sr']);
            $table->string('source_table');
            $table->bigInteger('source_id');
            
            // Technical Data
            $table->string('nom_sr');
            $table->string('localisation')->nullable();
            $table->year('annee_service')->nullable();
            $table->year('annee_transfert_ona')->nullable();
            $table->string('etat')->nullable();
            
            $table->integer('nb_pompes_n_plus_1')->default(0);
            $table->decimal('hmt_m', 8, 2)->nullable();
            $table->decimal('debit_nominal_ls', 10, 2)->nullable();
            $table->decimal('puissance_installee_kw', 10, 2)->nullable();
            
            $table->integer('nb_pompes_arret')->default(0);
            $table->integer('nb_pompes_marche')->default(0);
            
            $table->string('type_pompage')->nullable();
            $table->string('destination_eaux')->nullable();
            $table->string('impact')->nullable();

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['source_level', 'source_id']);
            $table->index(['unite_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_sr_statique');
    }
};
