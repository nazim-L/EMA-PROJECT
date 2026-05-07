<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Zone;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminZoneController extends Controller
{
    /**
     * List all operational zones with associated unit counts
     * @return \Illuminate\Http\JsonResponse
     */
    public function index()
    {
        return response()->json(Zone::withCount('unites')->get());
    }

    /**
     * Create a new Zone and optionally an administrative user for it
     * @param Request $request Zone data and optional admin user credentials
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code' => 'required|string|unique:zones,code',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string',
            'dg_id' => 'required|exists:dg,id',
            // User fields (optional)
            'user_name' => 'nullable|string|max:255',
            'user_email' => 'nullable|email|unique:users,email',
            'user_password' => 'nullable|string|min:6'
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $zone = Zone::create([
                'code' => $validated['code'],
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'status' => $validated['status'] ?? 'active',
                'dg_id' => $validated['dg_id']
            ]);

            if ($request->filled('user_email')) {
                $role = Role::where('slug', 'zone_admin')->first();
                User::create([
                    'name' => $validated['user_name'] ?? $validated['name'] . " Admin",
                    'email' => $validated['user_email'],
                    'password' => Hash::make($validated['user_password']),
                    'role_id' => $role ? $role->id : null,
                    'status' => 'active',
                    'is_active' => true,
                    'zone_id' => $zone->id // Link to zone
                ]);
            }

            return response()->json($zone, 201);
        });
    }

    /**
     * Retrieve details of a specific Zone including its Units
     * @param Zone $zone
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Zone $zone)
    {
        return response()->json($zone->load('unites'));
    }

    /**
     * Update Zone metadata
     * @param Request $request Updated zone data
     * @param Zone $zone
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Zone $zone)
    {
        $validated = $request->validate([
            'code' => 'sometimes|string|unique:zones,code,' . $zone->id,
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|string',
            'dg_id' => 'sometimes|exists:dg,id'
        ]);

        $zone->update($validated);
        return response()->json($zone);
    }

    /**
     * Delete a Zone if it has no dependent Units
     * @param Zone $zone
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Zone $zone)
    {
        // Check for dependencies
        if ($zone->unites()->count() > 0) {
            return response()->json(['message' => 'Impossible de supprimer une zone avec des unités rattachées.'], 422);
        }
        $zone->delete();
        return response()->json(null, 204);
    }
}
