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
        Schema::table('u2_sr_statique', function (Blueprint $table) {
            // Pump 1
            $table->decimal('p1_hmt', 8, 2)->nullable()->after('nb_pompes_n_plus_1');
            $table->decimal('p1_debit', 10, 2)->nullable()->after('p1_hmt');
            $table->decimal('p1_puissance', 10, 2)->nullable()->after('p1_debit');

            // Pump 2
            $table->decimal('p2_hmt', 8, 2)->nullable()->after('p1_puissance');
            $table->decimal('p2_debit', 10, 2)->nullable()->after('p2_hmt');
            $table->decimal('p2_puissance', 10, 2)->nullable()->after('p2_debit');

            // Pump 3
            $table->decimal('p3_hmt', 8, 2)->nullable()->after('p2_puissance');
            $table->decimal('p3_debit', 10, 2)->nullable()->after('p3_hmt');
            $table->decimal('p3_puissance', 10, 2)->nullable()->after('p3_debit');

            // Pump 4
            $table->decimal('p4_hmt', 8, 2)->nullable()->after('p3_puissance');
            $table->decimal('p4_debit', 10, 2)->nullable()->after('p4_hmt');
            $table->decimal('p4_puissance', 10, 2)->nullable()->after('p4_debit');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('u2_sr_statique', function (Blueprint $table) {
            $table->dropColumn([
                'p1_hmt', 'p1_debit', 'p1_puissance',
                'p2_hmt', 'p2_debit', 'p2_puissance',
                'p3_hmt', 'p3_debit', 'p3_puissance',
                'p4_hmt', 'p4_debit', 'p4_puissance'
            ]);
        });
    }
};
