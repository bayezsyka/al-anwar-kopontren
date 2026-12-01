<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Http\Requests\Produk\SimpanSatuanRequest;
use App\Models\SatuanProduk;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SatuanProdukController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(Request $request): Response
    {
        $cari = trim((string) $request->query('cari', ''));

        $daftarSatuan = SatuanProduk::query()
            ->withCount('produk')
            ->when($cari !== '', function ($query) use ($cari) {
                $query->where('nama', 'like', "%{$cari}%")
                    ->orWhere('singkatan', 'like', "%{$cari}%");
            })
            ->orderBy('nama')
            ->get();

        return Inertia::render('MasterData/SatuanProduk', [
            'daftarSatuan' => $daftarSatuan,
            'filter' => ['cari' => $cari],
        ]);
    }

    public function store(SimpanSatuanRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $satuan = SatuanProduk::query()->create([
            'nama' => trim($data['nama']),
            'singkatan' => trim($data['singkatan']),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'tambah_satuan_produk',
            "Menambahkan satuan produk {$satuan->nama} ({$satuan->singkatan})",
            $satuan,
        );

        return back()->with('sukses', "Satuan {$satuan->nama} berhasil ditambahkan.");
    }

    public function update(SimpanSatuanRequest $request, SatuanProduk $satuan): RedirectResponse
    {
        $data = $request->validated();

        $satuan->update([
            'nama' => trim($data['nama']),
            'singkatan' => trim($data['singkatan']),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'ubah_satuan_produk',
            "Memperbarui satuan produk {$satuan->nama} ({$satuan->singkatan})",
            $satuan,
        );

        return back()->with('sukses', "Satuan {$satuan->nama} berhasil diperbarui.");
    }

    public function destroy(Request $request, SatuanProduk $satuan): RedirectResponse
    {
        if ($satuan->produk()->exists()) {
            return back()->with('error', "Satuan {$satuan->nama} masih digunakan oleh produk.");
        }

        $nama = $satuan->nama;
        $satuan->delete();

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'hapus_satuan_produk',
            "Menghapus satuan produk {$nama}",
        );

        return back()->with('sukses', "Satuan {$nama} berhasil dihapus.");
    }
}
