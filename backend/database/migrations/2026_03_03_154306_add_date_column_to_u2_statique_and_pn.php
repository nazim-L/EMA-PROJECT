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
        if (!Schema::hasColumn('u2_collecte_statique', 'date')) {
            Schema::table('u2_collecte_statique', function (Blueprint $table) {
                $table->date('date')->nullable()->after('year');
            });
        }

        if (!Schema::hasColumn('u2_points_noirs', 'date')) {
            Schema::table('u2_points_noirs', function (Blueprint $table) {
                $table->date('date')->nullable()->after('source_id');
            });
        }
    }

    public function down(): void
    {
        Schema::table('u2_collecte_statique', function (Blueprint $table) {
            $table->dropColumn('date');
        });

        Schema::table('u2_points_noirs', function (Blueprint $table) {
            $table->dropColumn('date');
        });
    }
};
