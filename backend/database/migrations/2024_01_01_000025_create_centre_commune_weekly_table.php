<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('centre_weekly', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centre_id')->constrained('centres')->onDelete('cascade');
            $table->date('week_start'); // Saturday
            $table->date('week_end');   // Friday

            $table->timestamps();
            
            $table->unique(['centre_id', 'week_start']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('centre_commune_weekly');
    }
};
