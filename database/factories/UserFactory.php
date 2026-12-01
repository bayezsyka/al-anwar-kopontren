<?php

namespace Database\Factories;

use App\Enums\PeranPengguna;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'nama_pengguna' => fake()->unique()->userName(),
            'email' => fake()->unique()->safeEmail(),
            'peran' => PeranPengguna::Kasir,
            'aktif' => true,
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    public function admin(): static
    {
        return $this->state(fn (array $attributes) => [
            'peran' => PeranPengguna::Admin,
        ]);
    }

    public function kasir(): static
    {
        return $this->state(fn (array $attributes) => [
            'peran' => PeranPengguna::Kasir,
        ]);
    }

    public function nonaktif(): static
    {
        return $this->state(fn (array $attributes) => [
            'aktif' => false,
        ]);
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
