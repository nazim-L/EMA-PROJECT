<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_collecte_travaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Identification
            $table->bigInteger('source_id');
            $table->date('date_reference');

            // Data Fields
            $table->decimal('pose_conduites_ml', 10, 2)->default(0);
            $table->integer('regards_realises')->default(0);
            $table->integer('branchements_realises')->default(0);
            
            $table->json('nature_prestation')->nullable();
            $table->string('organisme')->nullable();
            $table->decimal('montant_ht', 15, 2)->default(0);

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['unite_id', 'date_reference']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_collecte_travaux');
    }
};
