<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('u2_moyens_materiels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unite_id')->constrained('unites')->onDelete('cascade');
            
            // Period
            $table->integer('month');
            $table->year('year');
            
            // Equipment Type
            $table->string('moyen_type');
            
            // Data across categories
            $table->integer('centre_total')->default(0);
            $table->integer('centre_panne')->default(0);
            
            $table->integer('step_total')->default(0);
            $table->integer('step_panne')->default(0);
            
            $table->integer('sr_total')->default(0);
            $table->integer('sr_panne')->default(0);

            $table->timestamps();

            $table->unique(['unite_id', 'month', 'year', 'moyen_type'], 'u2_moyens_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('u2_moyens_materiels');
    }
};
