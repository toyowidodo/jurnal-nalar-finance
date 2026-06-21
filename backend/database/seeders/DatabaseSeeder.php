<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Akun Super Admin (Akses Penuh)
        User::create([
            'name'     => 'Super Admin',
            'email'    => 'superadmin@jurnalnalar.com',
            'password' => Hash::make('password123'),
            'role'     => 'super_admin',
        ]);

        // 2. Akun Admin Keuangan (Akses Data Keuangan)
        User::create([
            'name'     => 'Admin Keuangan',
            'email'    => 'finance@jurnalnalar.com',
            'password' => Hash::make('password123'),
            'role'     => 'admin_keuangan',
        ]);

        // 3. Akun Editor (Akses Data Artikel/Jurnal saja)
        User::create([
            'name'     => 'Editor',
            'email'    => 'editor@jurnalnalar.com',
            'password' => Hash::make('password123'),
            'role'     => 'editor',
        ]);
    }
}
