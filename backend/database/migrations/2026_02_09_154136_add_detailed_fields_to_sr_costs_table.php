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
            // Maintenance details
            $table->decimal('cost_spare_parts_da', 15, 2)->default(0)->after('cost_energy_da');
            $table->decimal('cost_small_equipment_da', 15, 2)->default(0)->after('cost_spare_parts_da');
            $table->decimal('cost_tools_equipment_da', 15, 2)->default(0)->after('cost_small_equipment_da');
            $table->decimal('cost_external_repairs_da', 15, 2)->default(0)->after('cost_tools_equipment_da');

            // Others details
            $table->decimal('cost_fuel_lubricants_da', 15, 2)->default(0)->after('cost_other_da');
            $table->decimal('cost_epi_da', 15, 2)->default(0)->after('cost_fuel_lubricants_da');
            $table->decimal('cost_hardware_tools_da', 15, 2)->default(0)->after('cost_epi_da');
        });
    }

    public function down(): void
    {
        Schema::table('sr_costs', function (Blueprint $table) {
            $table->dropColumn([
                'cost_spare_parts_da',
                'cost_small_equipment_da',
                'cost_tools_equipment_da',
                'cost_external_repairs_da',
                'cost_fuel_lubricants_da',
                'cost_epi_da',
                'cost_hardware_tools_da'
            ]);
        });
    }
};
