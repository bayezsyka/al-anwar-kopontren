<?php

namespace Tests\Feature\Pos;

use App\Enums\JenisTransaksiKeuangan;
use App\Models\KategoriKeuangan;
use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MasterDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dapat_melakukan_crud_kategori_produk_dan_satuan_produk(): void
    {
        $admin = User::factory()->admin()->create();

        // CRUD Kategori Produk
        $this->actingAs($admin)->post(route('master.kategori-produk.store'), [
            'nama' => 'Obat & Kesehatan',
            'kode' => 'OBT',
            'keterangan' => 'Kebutuhan P3K santri',
            'aktif' => true,
        ])->assertRedirect();

        $kategori = KategoriProduk::query()->where('nama', 'Obat & Kesehatan')->firstOrFail();

        $this->actingAs($admin)->put(route('master.kategori-produk.update', $kategori->id), [
            'nama' => 'Kesehatan Santri',
            'kode' => 'KSH',
            'keterangan' => 'Diperbarui',
            'aktif' => true,
        ])->assertRedirect();

        $this->assertSame('Kesehatan Santri', $kategori->fresh()->nama);

        // CRUD Satuan Produk
        $this->actingAs($admin)->post(route('master.satuan-produk.store'), [
            'nama' => 'Renteng',
            'singkatan' => 'rtg',
        ])->assertRedirect();

        $satuan = SatuanProduk::query()->where('nama', 'Renteng')->firstOrFail();

        $this->actingAs($admin)->put(route('master.satuan-produk.update', $satuan->id), [
            'nama' => 'Sachet',
            'singkatan' => 'sch',
        ])->assertRedirect();

        $this->assertSame('Sachet', $satuan->fresh()->nama);

        // Proteksi hapus jika dipakai produk
        Produk::query()->create([
            'kategori_produk_id' => $kategori->id,
            'satuan_produk_id' => $satuan->id,
            'kode_sku' => 'KSH-001',
            'nama' => 'Minyak Kayu Putih',
            'harga_beli' => 10000,
            'harga_jual' => 13000,
            'stok' => 5,
            'stok_minimum' => 2,
            'aktif' => true,
        ]);

        $this->actingAs($admin)->delete(route('master.kategori-produk.destroy', $kategori->id))
            ->assertSessionHas('error');
        $this->actingAs($admin)->delete(route('master.satuan-produk.destroy', $satuan->id))
            ->assertSessionHas('error');
        $this->assertDatabaseHas(KategoriProduk::class, ['id' => $kategori->id]);
        $this->assertDatabaseHas(SatuanProduk::class, ['id' => $satuan->id]);
    }

    public function test_admin_dapat_melakukan_crud_kategori_keuangan(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post(route('master.kategori-keuangan.store'), [
            'nama' => 'Perawatan Gedung',
            'jenis' => JenisTransaksiKeuangan::Pengeluaran->value,
            'keterangan' => 'Biaya perbaikan fasilitas koperasi',
            'aktif' => true,
        ])->assertRedirect();

        $kategori = KategoriKeuangan::query()->where('nama', 'Perawatan Gedung')->firstOrFail();

        $this->actingAs($admin)->put(route('master.kategori-keuangan.update', $kategori->id), [
            'nama' => 'Pemeliharaan Koperasi',
            'jenis' => JenisTransaksiKeuangan::Pengeluaran->value,
            'aktif' => true,
        ])->assertRedirect();

        $this->assertSame('Pemeliharaan Koperasi', $kategori->fresh()->nama);

        $this->actingAs($admin)->delete(route('master.kategori-keuangan.destroy', $kategori->id))
            ->assertRedirect();

        $this->assertDatabaseMissing(KategoriKeuangan::class, ['id' => $kategori->id]);
    }
}
