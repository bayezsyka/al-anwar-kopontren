<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_rute_lupa_password_publik_dinonaktifkan(): void
    {
        $this->get('/forgot-password')->assertNotFound();
    }
}
