<?php

namespace Tests\Feature\Pos;

use App\Enums\JenisMutasiStok;
use App\Enums\JenisTransaksiKeuangan;
use App\Enums\PeranPengguna;
use App\Models\KategoriProduk;
use App\Models\LogAktivitas;
use App\Models\MutasiStok;
use App\Models\PengaturanKoperasi;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Models\TransaksiKeuangan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class InventarisKeuanganPenggunaTest extends TestCase
{
    use RefreshDatabase;

    public function test_form_produk_tanpa_foto_menyimpan_stok_dan_menjelaskan_kesalahan(): void
    {
        $admin = User::factory()->admin()->create();
        $kategori = KategoriProduk::query()->create(['nama' => 'ATK', 'kode' => 'ATK', 'aktif' => true]);
        $satuan = SatuanProduk::query()->create(['nama' => 'Pieces', 'singkatan' => 'pcs']);
        $data = [
            'kategori_produk_id' => (string) $kategori->id,
            'satuan_produk_id' => (string) $satuan->id,
            'nama' => 'Buku Tulis',
            'foto' => '',
            'kode_sku' => '',
            'barcode' => '',
            'harga_beli' => '3000',
            'harga_jual' => '4500',
            'stok' => '10',
            'stok_minimum' => '5',
            'aktif' => '1',
            'hapus_foto' => '0',
        ];

        $this->actingAs($admin)->from(route('produk.index'))
            ->post(route('produk.store'), array_replace($data, ['stok' => '']))
            ->assertRedirect(route('produk.index'))
            ->assertSessionHasErrors(['stok' => 'Stok awal wajib diisi.']);
        $this->assertDatabaseCount('produk', 0);

        $this->post(route('produk.store'), array_replace($data, [
            'harga_beli' => '03000',
            'harga_jual' => '04500',
            'stok' => '010',
            'stok_minimum' => '005',
        ]))->assertRedirect()->assertSessionHasNoErrors();
        $this->assertDatabaseHas('produk', [
            'nama' => 'Buku Tulis',
            'harga_beli' => 3000,
            'harga_jual' => 4500,
            'stok' => 10,
            'stok_minimum' => 5,
            'foto' => null,
        ]);
    }

    public function test_foto_produk_dan_stok_awal_dapat_disimpan_dan_batas_foto_divalidasi(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $kategori = KategoriProduk::query()->create(['nama' => 'ATK', 'kode' => 'ATK', 'aktif' => true]);
        $satuan = SatuanProduk::query()->create(['nama' => 'Pieces', 'singkatan' => 'pcs']);
        $data = [
            'kategori_produk_id' => $kategori->id,
            'satuan_produk_id' => $satuan->id,
            'nama' => 'Buku Tulis',
            'harga_beli' => 3000,
            'harga_jual' => 4500,
            'stok' => 10,
            'stok_minimum' => 3,
        ];

        $this->actingAs($admin)->post(route('produk.store'), $data + [
            'foto' => UploadedFile::fake()->image('produk.jpg')->size(3500),
        ])->assertSessionHasNoErrors()->assertRedirect();

        $produk = Produk::query()->sole();
        $this->assertSame(10, $produk->stok);
        Storage::disk('public')->assertExists($produk->foto);

        $this->post(route('produk.store'), $data + [
            'foto' => UploadedFile::fake()->image('terlalu-besar.jpg')->size(5121),
        ])->assertSessionHasErrors(['foto' => 'Ukuran foto produk maksimal 5 MB.']);
        $this->assertDatabaseCount('produk', 1);
    }

    public function test_admin_dapat_mengelola_produk_dan_mutasi_stok(): void
    {
        $admin = User::factory()->admin()->create();
        $kategori = KategoriProduk::query()->create(['nama' => 'ATK', 'kode' => 'ATK', 'aktif' => true]);
        $satuan = SatuanProduk::query()->create(['nama' => 'Pieces', 'singkatan' => 'pcs']);

        $this->actingAs($admin)->post(route('produk.store'), [
            'kategori_produk_id' => $kategori->id,
            'satuan_produk_id' => $satuan->id,
            'kode_sku' => 'ATK-001',
            'barcode' => '8990001112223',
            'nama' => 'Buku Tulis Pesantren',
            'harga_beli' => 3000,
            'harga_jual' => 4500,
            'stok' => 10,
            'stok_minimum' => 3,
            'aktif' => true,
        ])->assertRedirect();

        $produk = Produk::query()->where('kode_sku', 'ATK-001')->firstOrFail();
        $this->assertSame(10, $produk->stok);

        // Stok masuk
        $this->actingAs($admin)->post(route('inventaris.store'), [
            'produk_id' => $produk->id,
            'jenis' => JenisMutasiStok::Masuk->value,
            'nilai' => 5,
            'keterangan' => 'Kulakan tambahan',
        ])->assertRedirect();
        $this->assertSame(15, $produk->fresh()->stok);

        // Penyesuaian stok fisik menjadi 12
        $this->actingAs($admin)->post(route('inventaris.store'), [
            'produk_id' => $produk->id,
            'jenis' => JenisMutasiStok::Penyesuaian->value,
            'nilai' => 12,
            'keterangan' => 'Stock opname sore',
        ])->assertRedirect();
        $this->assertSame(12, $produk->fresh()->stok);

        $this->assertDatabaseHas(MutasiStok::class, [
            'produk_id' => $produk->id,
            'jenis' => JenisMutasiStok::Penyesuaian->value,
            'jumlah' => -3,
            'stok_sebelum' => 15,
            'stok_sesudah' => 12,
        ]);

        // Stok keluar melebihi saldo ditolak
        $this->actingAs($admin)->post(route('inventaris.store'), [
            'produk_id' => $produk->id,
            'jenis' => JenisMutasiStok::Keluar->value,
            'nilai' => 50,
            'keterangan' => 'Keluar berlebihan',
        ])->assertSessionHasErrors('jumlah');
        $this->assertSame(12, $produk->fresh()->stok);
    }

    public function test_admin_dapat_mencatat_keuangan_dan_mengubah_pengaturan(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post(route('keuangan.store'), [
            'jenis' => JenisTransaksiKeuangan::Pengeluaran->value,
            'kategori' => 'Listrik & Air',
            'nominal' => 150000,
            'tanggal_transaksi' => now()->toDateString(),
            'keterangan' => 'Tagihan listrik koperasi',
        ])->assertRedirect();

        $this->assertDatabaseHas(TransaksiKeuangan::class, [
            'kategori' => 'Listrik & Air',
            'nominal' => 150000,
        ]);

        $this->actingAs($admin)->put(route('pengaturan.update'), [
            'nama_koperasi' => 'Kopontren Al-Anwar Pakijangan',
            'subjudul' => 'Unit Niaga Pesantren',
            'alamat' => 'Pakijangan, Brebes',
            'telepon' => '08123456789',
            'email' => 'kopontren@alanwarpakijangan.com',
            'lebar_kertas_struk' => '80mm',
            'header_struk' => 'Selamat Berbelanja',
            'footer_struk' => 'Terima kasih',
            'tampilkan_logo_struk' => true,
            'tampilkan_kasir_struk' => true,
            'info_rekening_transfer' => 'BSI 123456',
            'info_qris' => 'QRIS Kopontren',
            'ambang_stok_menipis_default' => 7,
        ])->assertRedirect();

        $pengaturan = PengaturanKoperasi::ambilAktif();
        $this->assertSame('80mm', $pengaturan->lebar_kertas_struk);
        $this->assertSame(7, $pengaturan->ambang_stok_menipis_default);
    }

    public function test_admin_dapat_membuat_mengedit_menonaktifkan_dan_mereset_password_akun(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)->post(route('pengguna.store'), [
            'name' => 'Kasir Sore',
            'nama_pengguna' => 'kasirsore',
            'email' => 'kasirsore@alanwarpakijangan.com',
            'peran' => PeranPengguna::Kasir->value,
            'aktif' => true,
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ])->assertRedirect();

        $kasirBaru = User::query()->where('email', 'kasirsore@alanwarpakijangan.com')->firstOrFail();

        $this->actingAs($admin)->put(route('pengguna.update', $kasirBaru->id), [
            'name' => 'Kasir Sore Updated',
            'nama_pengguna' => 'kasirsore',
            'email' => 'kasirsore@alanwarpakijangan.com',
            'peran' => PeranPengguna::Kasir->value,
            'aktif' => false,
        ])->assertRedirect();

        $this->assertFalse($kasirBaru->fresh()->aktif);

        $this->actingAs($admin)->patch(route('pengguna.reset-password', $kasirBaru->id), [
            'password' => 'sandibaru123',
            'password_confirmation' => 'sandibaru123',
        ])->assertRedirect();

        $this->assertTrue(Hash::check('sandibaru123', $kasirBaru->fresh()->password));
        $this->assertDatabaseHas(LogAktivitas::class, [
            'pengguna_id' => $admin->id,
            'modul' => 'pengguna',
            'aksi' => 'reset_password',
        ]);
    }
}
