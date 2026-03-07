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
        Schema::table('srs', function (Blueprint $table) {
            $table->integer('nb_pompes_marche')->default(0)->after('number_of_pumps');
            $table->integer('nb_pompes_arret')->default(0)->after('nb_pompes_marche');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('srs', function (Blueprint $table) {
            $table->dropColumn(['nb_pompes_marche', 'nb_pompes_arret']);
        });
    }
};
