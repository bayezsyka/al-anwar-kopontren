<?php

namespace App\Models;

use App\Enums\PeranPengguna;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'nama_pengguna',
        'email',
        'peran',
        'aktif',
        'password',
        'terakhir_login_pada',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'peran' => PeranPengguna::class,
            'aktif' => 'boolean',
            'terakhir_login_pada' => 'datetime',
        ];
    }

    public function adalahAdmin(): bool
    {
        return $this->peran === PeranPengguna::Admin;
    }

    public function adalahKasir(): bool
    {
        return $this->peran === PeranPengguna::Kasir;
    }

    public function penjualan(): HasMany
    {
        return $this->hasMany(Penjualan::class, 'kasir_id');
    }

    public function mutasiStok(): HasMany
    {
        return $this->hasMany(MutasiStok::class, 'pengguna_id');
    }

    public function logAktivitas(): HasMany
    {
        return $this->hasMany(LogAktivitas::class, 'pengguna_id');
    }
}
