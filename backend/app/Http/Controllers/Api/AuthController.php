<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    use ApiResponse;

    /**
     * Login user dan buat token API.
     *
     * POST /api/login
     *
     * Body:
     * - email: string (wajib)
     * - password: string (wajib, minimal 8 karakter)
     *
     * Response sukses:
     * - user: data user yang login
     * - token: token untuk mengakses API
     */
    public function login(LoginRequest $request): JsonResponse
    {
        // 1. Cari user berdasarkan email
        $user = User::where('email', $request->email)->first();

        // 2. Cek apakah user ada dan password benar
        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->errorResponse(
                'Email atau password salah.',
                401
            );
        }

        // 3. Hapus token lama (jika ada) agar tidak menumpuk
        $user->tokens()->delete();

        // 4. Buat token baru
        $token = $user->createToken('auth-token')->plainTextToken;

        // 5. Kirim response sukses
        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Login berhasil.');
    }

    /**
     * Logout user dan hapus token.
     *
     * POST /api/logout
     * Header: Authorization: Bearer {token}
     */
    public function logout(Request $request): JsonResponse
    {
        // Hapus token yang sedang digunakan
        $request->user()->currentAccessToken()->delete();

        return $this->successResponse(
            null,
            'Logout berhasil.'
        );
    }

    public function me(Request $request): JsonResponse
    {
        return $this->successResponse(
            new UserResource($request->user()),
            'Data user berhasil diambil.'
        );
    }

    /**
     * Memperbarui profil user (Nama, Email, dan Password opsional).
     *
     * PUT /api/update-profile
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8|confirmed',
        ]);

        $user->name = $request->name;
        $user->email = $request->email;

        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        $user->save();

        return $this->successResponse(
            new UserResource($user),
            'Profil berhasil diperbarui.'
        );
    }
}
