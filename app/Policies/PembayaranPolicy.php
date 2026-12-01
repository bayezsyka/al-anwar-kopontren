<?php

namespace App\Policies;

use App\Models\Pembayaran;
use App\Models\User;

class PembayaranPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin() || $pengguna->adalahKasir();
    }

    public function process(User $pengguna): bool
    {
        return $pengguna->aktif && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }

    public function confirm(User $pengguna, Pembayaran $pembayaran): bool
    {
        return $pengguna->aktif && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }
}
