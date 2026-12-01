<?php

namespace App\Policies;

use App\Models\Penjualan;
use App\Models\User;

class PenjualanPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin() || $pengguna->adalahKasir();
    }

    public function create(User $pengguna): bool
    {
        return $pengguna->aktif && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }

    public function view(User $pengguna, Penjualan $penjualan): bool
    {
        return $pengguna->adalahAdmin() || $pengguna->adalahKasir();
    }

    public function cancel(User $pengguna, Penjualan $penjualan): bool
    {
        return $pengguna->adalahAdmin() || $pengguna->id === $penjualan->kasir_id;
    }
}
