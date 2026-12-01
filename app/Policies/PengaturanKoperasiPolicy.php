<?php

namespace App\Policies;

use App\Models\PengaturanKoperasi;
use App\Models\User;

class PengaturanKoperasiPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function update(User $pengguna, PengaturanKoperasi $pengaturan): bool
    {
        return $pengguna->adalahAdmin();
    }
}
