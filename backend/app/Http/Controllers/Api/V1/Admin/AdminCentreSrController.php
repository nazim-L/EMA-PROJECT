<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\CentreSr;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminCentreSrController extends Controller
{
    public function index(Request $request)
    {
        $query = CentreSr::with('unite');
        if ($request->has('unite_id')) {
            $query->where('unite_id', $request->unite_id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'unite_id' => 'required|exists:unites,id',
            'code' => 'required|string|unique:centre_sr,code',
            'name' => 'required|string|max:255',
            'location' => 'nullable|string',
            'status' => 'nullable|string',
            // User fields (optional)
            'user_name' => 'nullable|string|max:255',
            'user_email' => 'nullable|email|unique:users,email',
            'user_password' => 'nullable|string|min:6'
        ]);

        return DB::transaction(function () use ($validated, $request) {
            $centreSr = CentreSr::create([
                'unite_id' => $validated['unite_id'],
                'code' => $validated['code'],
                'name' => $validated['name'],
                'location' => $validated['location'] ?? null,
                'status' => $validated['status'] ?? 'active'
            ]);

            if ($request->filled('user_email')) {
                $role = Role::where('slug', 'centre_sr_admin')->first();
                User::create([
                    'name' => $validated['user_name'] ?? $validated['name'] . " Admin",
                    'email' => $validated['user_email'],
                    'password' => Hash::make($validated['user_password']),
                    'role_id' => $role ? $role->id : null,
                    'status' => 'active',
                    'is_active' => true,
                    'centre_sr_id' => $centreSr->id // Link to centre sr
                ]);
            }

            return response()->json($centreSr, 201);
        });
    }

    public function show(CentreSr $centreSr)
    {
        return response()->json($centreSr->load('unite'));
    }

    public function update(Request $request, CentreSr $centreSr)
    {
        $validated = $request->validate([
            'unite_id' => 'sometimes|exists:unites,id',
            'code' => 'sometimes|string|unique:centre_sr,code,' . $centreSr->id,
            'name' => 'sometimes|string|max:255',
            'location' => 'nullable|string',
            'status' => 'nullable|string'
        ]);

        $centreSr->update($validated);
        return response()->json($centreSr);
    }

    public function destroy(CentreSr $centreSr)
    {
        $centreSr->delete();
        return response()->json(null, 204);
    }
}
