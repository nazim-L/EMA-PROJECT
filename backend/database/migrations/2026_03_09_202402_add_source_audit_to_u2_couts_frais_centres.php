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
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            if (!Schema::hasColumn('u2_couts_frais_centres', 'source_level')) {
                $table->string('source_level')->nullable()->after('source_id');
            }
            if (!Schema::hasColumn('u2_couts_frais_centres', 'source_table')) {
                $table->string('source_table')->nullable()->after('source_level');
            }
        });
    }

    public function down(): void
    {
        Schema::table('u2_couts_frais_centres', function (Blueprint $table) {
            $table->dropColumn(['source_level', 'source_table']);
        });
    }
};
