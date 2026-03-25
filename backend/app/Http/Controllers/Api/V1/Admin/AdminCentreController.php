<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Centre;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminCentreController extends Controller
{
    public function index(Request $request)
    {
        $query = Centre::with('unite');
        if ($request->has('unite_id')) {
            $query->where('unite_id', $request->unite_id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'unite_id' => 'required|exists:unites,id',
            'code' => 'required|string|unique:centres,code',
            'name' => 'required|string|max:255',
            'commune' => 'nullable|string',
            'status' => 'nullable|string',
            // User fields (optional)
            'user_name' => 'nullable|string|max:255',
            'user_email' => 'nullable|email|unique:users,email',
            'user_password' => 'nullable|string|min:6'
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $centre = Centre::create([
                'unite_id' => $validated['unite_id'],
                'code' => $validated['code'],
                'name' => $validated['name'],
                'commune' => $validated['commune'] ?? null,
                'status' => $validated['status'] ?? 'active'
            ]);

            if ($request->filled('user_email')) {
                $role = Role::where('slug', 'admin_centre')->first();
                User::create([
                    'name' => $validated['user_name'] ?? $validated['name'] . " Admin",
                    'email' => $validated['user_email'],
                    'password' => Hash::make($validated['user_password']),
                    'role_id' => $role ? $role->id : null,
                    'status' => 'active',
                    'is_active' => true,
                    'centre_id' => $centre->id // Link to centre
                ]);
            }

            return response()->json($centre, 201);
        });
    }

    public function show(Centre $centre)
    {
        return response()->json($centre->load('unite'));
    }

    public function update(Request $request, Centre $centre)
    {
        $validated = $request->validate([
            'unite_id' => 'sometimes|exists:unites,id',
            'code' => 'sometimes|string|unique:centres,code,' . $centre->id,
            'name' => 'sometimes|string|max:255',
            'commune' => 'nullable|string',
            'status' => 'nullable|string'
        ]);

        $centre->update($validated);
        return response()->json($centre);
    }

    public function destroy(Centre $centre)
    {
        // Add checks if there's operational data linked to this centre
        $centre->delete();
        return response()->json(null, 204);
    }
}
