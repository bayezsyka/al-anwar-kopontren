<?php

namespace Tests\Feature\Pos;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OtorisasiPeranTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dapat_mengakses_seluruh_modul_pos(): void
    {
        $admin = User::factory()->admin()->create();

        $ruteAdmin = [
            route('dashboard'),
            route('kasir.index'),
            route('pembayaran.index'),
            route('produk.index'),
            route('inventaris.index'),
            route('master.kategori-produk.index'),
            route('master.satuan-produk.index'),
            route('master.kategori-keuangan.index'),
            route('laporan.index'),
            route('keuangan.index'),
            route('pengguna.index'),
            route('aktivitas.index'),
            route('pengaturan.index'),
        ];

        foreach ($ruteAdmin as $url) {
            $this->actingAs($admin)->get($url)->assertOk();
        }
    }

    public function test_kasir_hanya_dapat_mengakses_penjualan_dan_pembayaran(): void
    {
        $kasir = User::factory()->kasir()->create();

        $this->actingAs($kasir)->get(route('kasir.index'))->assertOk();
        $this->actingAs($kasir)->get(route('pembayaran.index'))->assertOk();

        $ruteTerlarang = [
            route('dashboard'),
            route('produk.index'),
            route('inventaris.index'),
            route('master.kategori-produk.index'),
            route('master.satuan-produk.index'),
            route('master.kategori-keuangan.index'),
            route('laporan.index'),
            route('keuangan.index'),
            route('pengguna.index'),
            route('aktivitas.index'),
            route('pengaturan.index'),
        ];

        foreach ($ruteTerlarang as $url) {
            $this->actingAs($kasir)->get($url)->assertForbidden();
        }
    }

    public function test_kasir_yang_dinonaktifkan_otomatis_keluar_saat_mengakses_rute(): void
    {
        $kasir = User::factory()->kasir()->nonaktif()->create();

        $response = $this->actingAs($kasir)->get(route('kasir.index'));

        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }
}
