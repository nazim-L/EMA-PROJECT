<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    /**
     * Authenticate user and return an access token
     * @param Request $request Contains email and password
     * @return \Illuminate\Http\JsonResponse Token and user data
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Identifiants invalides.'
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        $user->load(['centre.unite.zone', 'centreSr', 'role']);

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user
        ]);
    }

    /**
     * Log out the user by revoking the current access token
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse Success message
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie.'
        ]);
    }

    /**
     * Get the authenticated user details with related models
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse User object
     */
    public function me(Request $request)
    {
        $user = $request->user();
        $user->load(['centre.unite.zone', 'role']);
        return response()->json($user);
    }
}
