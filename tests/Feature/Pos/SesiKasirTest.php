<?php

namespace Tests\Feature\Pos;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SesiKasirTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Laravel melewati pemeriksaan CSRF ketika lingkungan aplikasinya testing.
        $this->app->instance('env', 'local');
    }

    public function test_token_lama_mengembalikan_kasir_ke_keranjang_tanpa_menyimpan_transaksi(): void
    {
        $this->actingAs(User::factory()->kasir()->create())
            ->withSession(['_token' => 'current-token'])
            ->post(route('kasir.store'), ['_token' => 'old-token'], ['X-Inertia' => 'true'])
            ->assertStatus(303)
            ->assertRedirect(route('kasir.index'))
            ->assertSessionHasErrors('penjualan');

        $this->assertDatabaseCount('penjualan', 0);
    }

    public function test_sesi_habis_mengarahkan_ke_login_dan_mengingat_halaman_kasir(): void
    {
        $this->post(route('kasir.store'), ['_token' => 'old-token'], ['X-Inertia' => 'true'])
            ->assertStatus(303)
            ->assertRedirect(route('login'))
            ->assertSessionHas('status')
            ->assertSessionHas('url.intended', route('kasir.index'));

        $this->assertDatabaseCount('penjualan', 0);
    }

    public function test_csrf_tetap_aktif_untuk_klien_non_inertia(): void
    {
        $this->post(route('kasir.store'), ['_token' => 'old-token'])->assertStatus(419);
    }
}
