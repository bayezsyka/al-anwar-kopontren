<?php

namespace Database\Seeders;

use App\Enums\PeranPengguna;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@kopontren.alanwarpakijangan.com'],
            [
                'name' => 'Administrator Kopontren',
                'nama_pengguna' => 'admin',
                'peran' => PeranPengguna::Admin,
                'aktif' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'kasir@kopontren.alanwarpakijangan.com'],
            [
                'name' => 'Kasir Kopontren',
                'nama_pengguna' => 'kasir',
                'peran' => PeranPengguna::Kasir,
                'aktif' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );
    }
}
