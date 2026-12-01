<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Http\Requests\Produk\SimpanKategoriRequest;
use App\Models\KategoriProduk;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KategoriProdukController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(Request $request): Response
    {
        $cari = trim((string) $request->query('cari', ''));

        $daftarKategori = KategoriProduk::query()
            ->withCount('produk')
            ->when($cari !== '', function ($query) use ($cari) {
                $query->where('nama', 'like', "%{$cari}%")
                    ->orWhere('kode', 'like', "%{$cari}%");
            })
            ->orderBy('nama')
            ->get();

        return Inertia::render('MasterData/KategoriProduk', [
            'daftarKategori' => $daftarKategori,
            'filter' => ['cari' => $cari],
        ]);
    }

    public function store(SimpanKategoriRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $kategori = KategoriProduk::query()->create([
            'nama' => trim($data['nama']),
            'kode' => ! empty($data['kode']) ? strtoupper(trim($data['kode'])) : null,
            'keterangan' => $data['keterangan'] ?? null,
            'aktif' => (bool) ($data['aktif'] ?? true),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'tambah_kategori_produk',
            "Menambahkan kategori produk {$kategori->nama}",
            $kategori,
        );

        return back()->with('sukses', "Kategori produk {$kategori->nama} berhasil ditambahkan.");
    }

    public function update(SimpanKategoriRequest $request, KategoriProduk $kategori): RedirectResponse
    {
        $data = $request->validated();

        $kategori->update([
            'nama' => trim($data['nama']),
            'kode' => ! empty($data['kode']) ? strtoupper(trim($data['kode'])) : null,
            'keterangan' => $data['keterangan'] ?? null,
            'aktif' => (bool) ($data['aktif'] ?? $kategori->aktif),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'ubah_kategori_produk',
            "Memperbarui kategori produk {$kategori->nama}",
            $kategori,
        );

        return back()->with('sukses', "Kategori produk {$kategori->nama} berhasil diperbarui.");
    }

    public function destroy(Request $request, KategoriProduk $kategori): RedirectResponse
    {
        if ($kategori->produk()->exists()) {
            return back()->with('error', "Kategori {$kategori->nama} masih digunakan oleh produk.");
        }

        $nama = $kategori->nama;
        $kategori->delete();

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'hapus_kategori_produk',
            "Menghapus kategori produk {$nama}",
        );

        return back()->with('sukses', "Kategori produk {$nama} berhasil dihapus.");
    }
}
