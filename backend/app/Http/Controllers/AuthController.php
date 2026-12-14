<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Create a new account and give the new user a login token.
    public function register(Request $request)
    {
        // Stop if the submitted name, email, or password is invalid.
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8|confirmed',
        ]);

        // Save the user with a securely hashed password.
        $user = User::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'password' => Hash::make($request->input('password')),
        ]);

        // Create the token that the mobile app sends with later requests.
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['token' => $token], 200);
    }

    public function login(Request $request)
    {
        // Check that an email and password were submitted.
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // Find the account with the submitted email.
        $user = User::where('email', $request->input('email'))->first();

        // Reject a missing account or incorrect password.
        if (! $user || ! Hash::check($request->input('password'), $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password',
            ], 401);
        }

        // Return a fresh token for successful login.
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['token' => $token], 200);
    }

    public function logout(Request $request)
    {
        // Delete the token used for this login session.
        $request->user()->currentAccessToken()->delete();
    }

    public function user(Request $request)
    {
        // Return the account of the currently logged-in user.
        return response()->json([
            'user' => $request->user(),
        ], 200);
    }
}
