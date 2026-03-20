<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SeedZoneData extends Command
{
    protected $signature = 'zone:seed-demo';
    protected $description = 'Update existing Unité records to be visible at Zone level (March 2026, status=signed)';

    public function handle()
    {
        $this->info('Updating u2_collecte_daily records...');
        DB::table('u2_collecte_daily')->update([
            'date_reference' => '2026-03-10',
            'status' => 'signed',
        ]);
        $count = DB::table('u2_collecte_daily')->count();
        $this->info("Updated $count rows in u2_collecte_daily");

        $this->info('Updating u2_points_noirs records...');
        DB::table('u2_points_noirs')->update(['status' => 'signed']);
        $c2 = DB::table('u2_points_noirs')->count();
        $this->info("Updated $c2 rows in u2_points_noirs");

        $this->info('Updating u2_sr_exploitation records...');
        DB::table('u2_sr_exploitation')->update([
            'month' => 3,
            'year' => 2026,
            'status' => 'signed',
        ]);
        $c3 = DB::table('u2_sr_exploitation')->count();
        $this->info("Updated $c3 rows in u2_sr_exploitation");

        $this->info('Done! Zone dashboard should now show March 2026 data.');
        return 0;
    }
}
