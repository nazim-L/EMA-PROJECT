<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserScope;
use Illuminate\Http\Request;

class AdminAssignmentController extends Controller
{
    public function index()
    {
        return response()->json(UserScope::with(['user', 'zone', 'unite', 'centre', 'centreSr'])->get());
    }

    public function assignScope(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'zone_id' => 'nullable|exists:zones,id',
            'unite_id' => 'nullable|exists:unites,id',
            'centre_id' => 'nullable|exists:centres,id',
            'centre_sr_id' => 'nullable|exists:centre_sr,id',
        ]);

        // Check if scope already exists
        $exists = UserScope::where($validated)->exists();
        if ($exists) {
            return response()->json(['message' => 'هذا النطاق معين مسبقاً لهذا المستخدم.'], 422);
        }

        $scope = UserScope::create($validated);
        return response()->json($scope, 201);
    }

    public function removeScope(UserScope $userScope)
    {
        $userScope->delete();
        return response()->json(null, 204);
    }

    public function getUserScopes(User $user)
    {
        return response()->json($user->scopes()->with(['zone', 'unite', 'centre', 'centreSr'])->get());
    }
}
