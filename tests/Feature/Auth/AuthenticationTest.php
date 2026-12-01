<?php

namespace Tests\Feature\Auth;

use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
    }

    public function test_admin_dapat_login_dan_diarahkan_ke_dashboard(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->post('/login', [
            'email' => $admin->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
        $this->assertDatabaseHas(LogAktivitas::class, [
            'pengguna_id' => $admin->id,
            'modul' => 'autentikasi',
            'aksi' => 'login',
        ]);
    }

    public function test_kasir_dapat_login_menggunakan_username_dan_diarahkan_ke_kasir(): void
    {
        $kasir = User::factory()->kasir()->create([
            'nama_pengguna' => 'kasirpagi',
        ]);

        $response = $this->post('/login', [
            'email' => 'kasirpagi',
            'password' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('kasir.index', absolute: false));
    }

    public function test_akun_nonaktif_tidak_dapat_login(): void
    {
        $nonaktif = User::factory()->kasir()->nonaktif()->create();

        $response = $this->post('/login', [
            'email' => $nonaktif->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/login');
    }
}
