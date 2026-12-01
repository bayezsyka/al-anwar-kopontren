<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function create(User $pengguna): bool
    {
        return $pengguna->adalahAdmin();
    }

    public function update(User $pengguna, User $target): bool
    {
        return $pengguna->adalahAdmin();
    }
}
