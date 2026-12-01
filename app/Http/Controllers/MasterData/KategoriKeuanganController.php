<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Http\Requests\MasterData\SimpanKategoriKeuanganRequest;
use App\Models\KategoriKeuangan;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KategoriKeuanganController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(Request $request): Response
    {
        $cari = trim((string) $request->query('cari', ''));
        $jenis = (string) $request->query('jenis', '');

        $daftarKategori = KategoriKeuangan::query()
            ->when($cari !== '', fn ($q) => $q->where('nama', 'like', "%{$cari}%"))
            ->when($jenis !== '', fn ($q) => $q->where('jenis', $jenis))
            ->orderBy('jenis')
            ->orderBy('nama')
            ->get();

        return Inertia::render('MasterData/KategoriKeuangan', [
            'daftarKategori' => $daftarKategori,
            'filter' => [
                'cari' => $cari,
                'jenis' => $jenis,
            ],
        ]);
    }

    public function store(SimpanKategoriKeuanganRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $kategori = KategoriKeuangan::query()->create([
            'nama' => trim($data['nama']),
            'jenis' => $data['jenis'],
            'keterangan' => $data['keterangan'] ?? null,
            'aktif' => (bool) ($data['aktif'] ?? true),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'tambah_kategori_keuangan',
            "Menambahkan kategori keuangan {$kategori->nama}",
            $kategori,
        );

        return back()->with('sukses', "Kategori keuangan {$kategori->nama} berhasil ditambahkan.");
    }

    public function update(SimpanKategoriKeuanganRequest $request, KategoriKeuangan $kategoriKeuangan): RedirectResponse
    {
        $data = $request->validated();

        $kategoriKeuangan->update([
            'nama' => trim($data['nama']),
            'jenis' => $data['jenis'],
            'keterangan' => $data['keterangan'] ?? null,
            'aktif' => (bool) ($data['aktif'] ?? $kategoriKeuangan->aktif),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'ubah_kategori_keuangan',
            "Memperbarui kategori keuangan {$kategoriKeuangan->nama}",
            $kategoriKeuangan,
        );

        return back()->with('sukses', "Kategori keuangan {$kategoriKeuangan->nama} berhasil diperbarui.");
    }

    public function destroy(Request $request, KategoriKeuangan $kategoriKeuangan): RedirectResponse
    {
        $nama = $kategoriKeuangan->nama;
        $kategoriKeuangan->delete();

        $this->layananAktivitas->catat(
            $request->user(),
            'master_data',
            'hapus_kategori_keuangan',
            "Menghapus kategori keuangan {$nama}",
        );

        return back()->with('sukses', "Kategori keuangan {$nama} berhasil dihapus.");
    }
}
