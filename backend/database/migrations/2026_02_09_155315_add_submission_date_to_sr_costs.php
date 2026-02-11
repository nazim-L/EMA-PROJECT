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
        Schema::table('sr_costs', function (Blueprint $table) {
            $table->date('submission_date')->nullable()->after('year');
        });
    }

    public function down(): void
    {
        Schema::table('sr_costs', function (Blueprint $table) {
            $table->dropColumn('submission_date');
        });
    }
};
