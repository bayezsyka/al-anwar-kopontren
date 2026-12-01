<?php

namespace App\Http\Controllers;

use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LogAktivitasController extends Controller
{
    public function index(Request $request): Response
    {
        $modul = $request->query('modul', '');
        $penggunaId = $request->query('pengguna_id', '');
        $cari = trim((string) $request->query('cari', ''));

        $daftarLog = LogAktivitas::query()
            ->when($modul !== '', fn ($q) => $q->where('modul', $modul))
            ->when($penggunaId !== '', fn ($q) => $q->where('pengguna_id', $penggunaId))
            ->when($cari !== '', function ($q) use ($cari) {
                $q->where(function ($sub) use ($cari) {
                    $sub->where('deskripsi', 'like', "%{$cari}%")
                        ->orWhere('aksi', 'like', "%{$cari}%")
                        ->orWhere('nama_pengguna', 'like', "%{$cari}%");
                });
            })
            ->latest('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('Aktivitas/Index', [
            'daftarLog' => $daftarLog,
            'daftarPengguna' => User::query()->orderBy('name')->get(['id', 'name']),
            'daftarModul' => [
                'autentikasi',
                'penjualan',
                'pembayaran',
                'produk',
                'inventaris',
                'keuangan',
                'pengguna',
                'pengaturan',
            ],
            'filter' => [
                'modul' => $modul,
                'pengguna_id' => $penggunaId !== '' ? (int) $penggunaId : '',
                'cari' => $cari,
            ],
        ]);
    }
}
