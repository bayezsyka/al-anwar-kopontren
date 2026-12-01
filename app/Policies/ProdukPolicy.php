<?php

namespace App\Policies;

use App\Models\Produk;
use App\Models\User;

class ProdukPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin() || $pengguna->adalahKasir();
    }

    public function manage(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function update(User $pengguna, Produk $produk): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function delete(User $pengguna, Produk $produk): bool
    {
        return $pengguna->adalahAdmin();
    }
}
