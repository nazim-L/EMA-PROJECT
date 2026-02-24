<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('u2_weekly_preventive', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Source Identification
            $table->bigInteger('source_id');
            $table->integer('week_number');
            $table->year('year');

            $table->string('wilaya_code')->nullable();
            $table->string('wilaya_name')->nullable();
            $table->integer('nb_communes')->default(0);

            // Performance Fields
            $table->decimal('lineaire_cure_ml', 10, 2)->default(0);
            $table->integer('nb_regards_cures')->default(0);
            $table->integer('nb_avaloirs_cures')->default(0);
            $table->decimal('caniveaux_cures_ml', 10, 2)->default(0);
            $table->decimal('dechets_evacues_m3', 10, 2)->default(0);
            $table->decimal('epuisement_eaux_m3', 10, 2)->default(0);

            // Logistics
            $table->integer('nb_cadres')->default(0);
            $table->integer('nb_agents')->default(0);
            $table->json('moyens_materiels')->nullable();

            // Validation Workflow
            $table->enum('status', ['draft', 'submitted', 'validated', 'rejected', 'signed'])->default('draft');
            $table->foreignId('validated_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('validated_at')->nullable();
            $table->text('signature_token')->nullable();

            $table->timestamps();
            
            $table->index(['unite_id', 'year', 'week_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('u2_weekly_preventive');
    }
};
