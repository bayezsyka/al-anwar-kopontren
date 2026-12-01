<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_registrasi_publik_dinonaktifkan(): void
    {
        $this->get('/register')->assertNotFound();

        $this->post('/register', [
            'name' => 'Pengguna Luar',
            'email' => 'luar@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertNotFound();
    }
}
