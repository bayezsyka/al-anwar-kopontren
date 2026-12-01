<?php

namespace App\Policies;

use App\Models\TransaksiKeuangan;
use App\Models\User;

class TransaksiKeuanganPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function create(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function delete(User $pengguna, TransaksiKeuangan $transaksi): bool
    {
        return $pengguna->adalahAdmin() && $transaksi->penjualan_id === null;
    }
}
