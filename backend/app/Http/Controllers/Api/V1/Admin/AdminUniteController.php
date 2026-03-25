<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Unite;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminUniteController extends Controller
{
    public function index(Request $request)
    {
        $query = Unite::with('zone')->withCount(['centres', 'centreSrs']);
        if ($request->has('zone_id')) {
            $query->where('zone_id', $request->zone_id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'zone_id' => 'required|exists:zones,id',
            'code' => 'required|string|unique:unites,code',
            'name' => 'required|string|max:255',
            'wilaya' => 'nullable|string',
            'status' => 'nullable|string',
            // User fields (optional)
            'user_name' => 'nullable|string|max:255',
            'user_email' => 'nullable|email|unique:users,email',
            'user_password' => 'nullable|string|min:6',
            'sr_names' => 'nullable|string'
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $unite = Unite::create([
                'zone_id' => $validated['zone_id'],
                'code' => $validated['code'],
                'name' => $validated['name'],
                'wilaya' => $validated['wilaya'] ?? null,
                'status' => $validated['status'] ?? 'active'
            ]);

            if ($request->filled('user_email')) {
                $role = \App\Models\Role::where('slug', 'unite_admin')->first();
                \App\Models\User::create([
                    'name' => $validated['user_name'] ?? $validated['name'] . " Admin",
                    'email' => $validated['user_email'],
                    'password' => \Illuminate\Support\Facades\Hash::make($validated['user_password']),
                    'role_id' => $role ? $role->id : null,
                    'status' => 'active',
                    'is_active' => true,
                    'unite_id' => $unite->id // Link to unit
                ]);
            }

            // Handle SR Stations (Now creating actual 'Sr' records under a default 'CentreSr')
            if ($request->filled('sr_names')) {
                // 1. Create a Default CentreSr to house these stations
                $centreSr = \App\Models\CentreSr::create([
                    'unite_id' => $unite->id,
                    'name' => "Centre SR - " . $unite->name,
                    'code' => strtoupper($unite->code . '-CSR'),
                    'status' => 'active'
                ]);

                // 2. Create individual SR Stations
                $names = array_filter(array_map('trim', explode("\n", $request->sr_names)));
                foreach ($names as $name) {
                    if (empty($name)) continue;
                    $slug = \Illuminate\Support\Str::slug($name);
                    \App\Models\Sr::create([
                        'centre_sr_id' => $centreSr->id,
                        'name' => $name,
                        'code' => strtoupper($unite->code . '-SR-' . $slug),
                        'commune' => $unite->name, // Default commune to unite name
                        'location' => 'N/A'
                    ]);
                }
            }

            return response()->json($unite, 201);
        });
    }

    public function show(Unite $unite)
    {
        return response()->json($unite->load(['zone', 'centres', 'centreSrs']));
    }

    public function update(Request $request, Unite $unite)
    {
        $validated = $request->validate([
            'zone_id' => 'sometimes|exists:zones,id',
            'code' => 'sometimes|string|unique:unites,code,' . $unite->id,
            'name' => 'sometimes|string|max:255',
            'wilaya' => 'nullable|string',
            'status' => 'nullable|string'
        ]);

        $unite->update($validated);
        return response()->json($unite);
    }

    public function destroy(Unite $unite)
    {
        if ($unite->centres()->count() > 0 || $unite->centreSrs()->count() > 0) {
            return response()->json(['message' => 'Impossible de supprimer une unité avec des centres rattachés.'], 422);
        }
        $unite->delete();
        return response()->json(null, 204);
    }
}
