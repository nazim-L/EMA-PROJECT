<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminUserController extends Controller
{
    public function index()
    {
        return response()->json(User::with(['role', 'zone', 'unite', 'centre', 'centreSr', 'scopes'])->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'status' => 'nullable|string',
            'is_active' => 'nullable|boolean',
            // Default scopes (optional)
            'zone_id' => 'nullable|exists:zones,id',
            'unite_id' => 'nullable|exists:unites,id',
            'centre_id' => 'nullable|exists:centres,id',
            'centre_sr_id' => 'nullable|exists:centre_sr,id',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        
        $user = User::create($validated);
        return response()->json($user->load('role'), 201);
    }

    public function show(User $user)
    {
        return response()->json($user->load(['role', 'zone', 'unite', 'centre', 'centreSr', 'scopes']));
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8',
            'role_id' => 'sometimes|exists:roles,id',
            'status' => 'sometimes|string',
            'is_active' => 'sometimes|boolean',
            'zone_id' => 'nullable|exists:zones,id',
            'unite_id' => 'nullable|exists:unites,id',
            'centre_id' => 'nullable|exists:centres,id',
            'centre_sr_id' => 'nullable|exists:centre_sr,id',
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);
        return response()->json($user->load('role'));
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 422);
        }
        $user->delete();
        return response()->json(null, 204);
    }
}
