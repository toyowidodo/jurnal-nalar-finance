<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Http\Resources\UserResource;

class UserController extends Controller
{
    use ApiResponse;

    /**
     * Tampilkan semua user.
     */
    public function index(): JsonResponse
    {
        $users = User::latest()->get();
        return $this->successResponse(
            UserResource::collection($users),
            'Daftar pengguna berhasil diambil.'
        );
    }

    /**
     * Tambah user baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role'     => 'required|string|in:super_admin,admin_keuangan,editor',
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role'     => $validated['role'],
        ]);

        return $this->successResponse(
            new UserResource($user),
            'Pengguna berhasil ditambahkan.',
            201
        );
    }

    /**
     * Tampilkan detail user tertentu.
     */
    public function show(User $user): JsonResponse
    {
        return $this->successResponse(
            new UserResource($user),
            'Detail pengguna berhasil diambil.'
        );
    }

    /**
     * Update user.
     */
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8',
            'role'     => 'required|string|in:super_admin,admin_keuangan,editor',
        ]);

        $user->name  = $validated['name'];
        $user->email = $validated['email'];
        $user->role  = $validated['role'];

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return $this->successResponse(
            new UserResource($user),
            'Pengguna berhasil diperbarui.'
        );
    }

    /**
     * Hapus user.
     */
    public function destroy(User $user): JsonResponse
    {
        // Cegah user menghapus dirinya sendiri
        if (auth()->id() === $user->id) {
            return $this->errorResponse('Anda tidak dapat menghapus akun Anda sendiri.', 400);
        }

        $user->delete();

        return $this->successResponse(
            null,
            'Pengguna berhasil dihapus.'
        );
    }
}
