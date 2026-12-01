<?php

namespace App\Http\Controllers;

use App\Enums\JenisMutasiStok;
use App\Http\Requests\Produk\SimpanProdukRequest;
use App\Models\KategoriProduk;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Services\LayananAktivitas;
use App\Services\LayananInventaris;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProdukController extends Controller
{
    public function __construct(
        private readonly LayananInventaris $layananInventaris,
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(Request $request): Response
    {
        $cari = trim((string) $request->query('cari', ''));
        $kategoriId = $request->query('kategori_id');
        $filterStok = $request->query('stok');

        $daftarProduk = Produk::query()
            ->with(['kategori:id,nama', 'satuan:id,nama,singkatan'])
            ->when($cari !== '', function ($query) use ($cari) {
                $query->where(function ($sub) use ($cari) {
                    $sub->where('nama', 'like', "%{$cari}%")
                        ->orWhere('kode_sku', 'like', "%{$cari}%")
                        ->orWhere('barcode', 'like', "%{$cari}%");
                });
            })
            ->when($kategoriId, fn ($q) => $q->where('kategori_produk_id', $kategoriId))
            ->when($filterStok === 'menipis', fn ($q) => $q->stokMenipis())
            ->orderBy('nama')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Produk/Index', [
            'daftarProduk' => $daftarProduk,
            'daftarKategori' => KategoriProduk::query()->where('aktif', true)->orderBy('nama')->get(),
            'daftarSatuan' => SatuanProduk::query()->orderBy('nama')->get(),
            'filter' => [
                'cari' => $cari,
                'kategori_id' => $kategoriId ? (int) $kategoriId : '',
                'stok' => $filterStok ?? '',
            ],
        ]);
    }

    public function store(SimpanProdukRequest $request): RedirectResponse
    {
        $pengguna = $request->user();
        $data = $request->validated();
        $pathFoto = $request->hasFile('foto')
            ? $request->file('foto')->store('produk', 'public')
            : null;

        DB::transaction(function () use ($pengguna, $data, $pathFoto) {
            $stokAwal = (int) ($data['stok'] ?? 0);
            $kodeSku = filled($data['kode_sku'] ?? null)
                ? strtoupper(trim((string) $data['kode_sku']))
                : Produk::buatKodeSkuOtomatis((int) $data['kategori_produk_id']);

            $produk = Produk::query()->create([
                'kategori_produk_id' => $data['kategori_produk_id'],
                'satuan_produk_id' => $data['satuan_produk_id'],
                'kode_sku' => $kodeSku,
                'barcode' => ! empty($data['barcode']) ? trim((string) $data['barcode']) : null,
                'nama' => trim($data['nama']),
                'foto' => $pathFoto,
                'harga_beli' => (int) $data['harga_beli'],
                'harga_jual' => (int) $data['harga_jual'],
                'stok' => 0,
                'stok_minimum' => (int) $data['stok_minimum'],
                'aktif' => (bool) ($data['aktif'] ?? true),
            ]);

            if ($stokAwal > 0) {
                $this->layananInventaris->catatMutasi(
                    $produk,
                    $pengguna,
                    JenisMutasiStok::Masuk,
                    $stokAwal,
                    'Stok awal produk baru',
                    Produk::class,
                    $produk->id,
                    false,
                );
            }

            $this->layananAktivitas->catat(
                $pengguna,
                'produk',
                'tambah_produk',
                "Menambahkan produk {$produk->nama} ({$produk->kode_sku})",
                $produk,
                ['harga_jual' => $produk->harga_jual, 'stok_awal' => $stokAwal],
            );
        });

        return back()->with('sukses', 'Produk baru berhasil ditambahkan.');
    }

    public function update(SimpanProdukRequest $request, Produk $produk): RedirectResponse
    {
        $data = $request->validated();
        $pathFoto = $produk->foto;

        if ($request->hasFile('foto')) {
            if ($produk->foto) {
                Storage::disk('public')->delete($produk->foto);
            }
            $pathFoto = $request->file('foto')->store('produk', 'public');
        } elseif ($request->boolean('hapus_foto')) {
            if ($produk->foto) {
                Storage::disk('public')->delete($produk->foto);
            }
            $pathFoto = null;
        }

        $kodeSku = filled($data['kode_sku'] ?? null)
            ? strtoupper(trim((string) $data['kode_sku']))
            : ($produk->kode_sku ?: Produk::buatKodeSkuOtomatis((int) $data['kategori_produk_id']));

        $produk->update([
            'kategori_produk_id' => $data['kategori_produk_id'],
            'satuan_produk_id' => $data['satuan_produk_id'],
            'kode_sku' => $kodeSku,
            'barcode' => ! empty($data['barcode']) ? trim((string) $data['barcode']) : null,
            'nama' => trim($data['nama']),
            'foto' => $pathFoto,
            'harga_beli' => (int) $data['harga_beli'],
            'harga_jual' => (int) $data['harga_jual'],
            'stok_minimum' => (int) $data['stok_minimum'],
            'aktif' => (bool) ($data['aktif'] ?? $produk->aktif),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'produk',
            'ubah_produk',
            "Memperbarui data produk {$produk->nama}",
            $produk,
            ['harga_beli' => $produk->harga_beli, 'harga_jual' => $produk->harga_jual],
        );

        return back()->with('sukses', "Data produk {$produk->nama} berhasil diperbarui.");
    }

    public function destroy(Request $request, Produk $produk): RedirectResponse
    {
        $this->authorize('delete', $produk);

        $nama = $produk->nama;
        $produk->delete();

        $this->layananAktivitas->catat(
            $request->user(),
            'produk',
            'hapus_produk',
            "Mengarsipkan produk {$nama}",
            $produk,
        );

        return back()->with('sukses', "Produk {$nama} berhasil dihapus dari daftar aktif.");
    }
}
