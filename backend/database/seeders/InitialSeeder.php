<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;
use App\Models\Dg;
use App\Models\Zone;
use App\Models\Unite;
use App\Models\Centre;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class InitialSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles
        $adminRole = Role::firstOrCreate(['slug' => 'admin_centre'], ['name' => 'Admin Centre']);
        $srAdminRole = Role::firstOrCreate(['slug' => 'centre_sr_admin'], ['name' => 'Admin Centre SR']);
        $uniteAdminRole = Role::firstOrCreate(['slug' => 'unite_admin'], ['name' => 'Admin Unité']);

        // 2. Hierarchy for ONA
        $dg = Dg::firstOrCreate(['code' => 'DG_ONA'], [
            'name' => 'Direction Générale ONA',
            'code' => 'DG_ONA',
            'address' => 'Alger'
        ]);

        $zone = Zone::firstOrCreate(['code' => 'ZONE_OUEST'], [
            'dg_id' => $dg->id,
            'name' => 'Zone Ouest'
        ]);

        $unite = Unite::firstOrCreate(['code' => 'U_ALGER'], [
            'zone_id' => $zone->id,
            'name' => 'Unité Alger'
        ]);

        $centre = Centre::firstOrCreate(['code' => 'C_ALGER_C'], [
            'unite_id' => $unite->id,
            'name' => 'Centre Alger Centre',
            'wilaya_name' => 'Alger',
            'wilaya_code' => '16'
        ]);

        $centreSr = \App\Models\CentreSr::firstOrCreate(['code' => 'CS_ALGER_C'], [
            'unite_id' => $unite->id,
            'name' => 'Centre SR Alger',
        ]);

        // 3. Users

        // User 1: Niveau Centre (centretst@gmail.com)
        User::updateOrCreate(['email' => 'centretst@gmail.com'], [
            'name' => 'Admin Centre Test',
            'password' => 'password',
            'role_id' => $adminRole->id,
            'centre_id' => $centre->id,
            'is_active' => true
        ]);

        // User 2: Centre SR (centresrtst@gmail.com) - Explicit Name
        User::updateOrCreate(['email' => 'centresrtst@gmail.com'], [
            'name' => 'Admin SR Test',
            'password' => 'password',
            'role_id' => $srAdminRole->id,
            'centre_sr_id' => $centreSr->id,
            'is_active' => true
        ]);

        // User 3: Niveau Unité (unitetst@gmail.com)
        User::updateOrCreate(['email' => 'unitetst@gmail.com'], [
            'name' => 'Admin Unité Test',
            'password' => 'password',
            'role_id' => $uniteAdminRole->id,
            'unite_id' => $unite->id,
            'is_active' => true
        ]);

        // User 4: Niveau Zone (zonetst@gmail.com)
        $zoneAdminRole = Role::firstOrCreate(['slug' => 'zone_admin'], ['name' => 'Admin Zone']);
        User::updateOrCreate(['email' => 'zonetst@gmail.com'], [
            'name' => 'Directeur Zone Ouest',
            'password' => 'password',
            'role_id' => $zoneAdminRole->id,
            'zone_id' => $zone->id,
            'is_active' => true
        ]);

        // User 5: Niveau DG (dgtst@gmail.com)
        $dgAdminRole = Role::firstOrCreate(['slug' => 'dg_admin'], ['name' => 'Admin DG']);
        User::updateOrCreate(['email' => 'dgtst@gmail.com'], [
            'name' => 'Directeur Général',
            'password' => 'password',
            'role_id' => $dgAdminRole->id,
            'dg_id' => $dg->id,
            'is_active' => true
        ]);
    }
}
