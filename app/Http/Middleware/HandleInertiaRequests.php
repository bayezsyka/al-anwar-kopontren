<?php

namespace App\Http\Middleware;

use App\Models\PengaturanKoperasi;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $pengguna = $request->user();

        $pengaturanRingkas = null;
        if (Schema::hasTable('pengaturan_koperasi')) {
            $pengaturan = PengaturanKoperasi::ambilAktif();
            $pengaturanRingkas = [
                'nama_koperasi' => $pengaturan->nama_koperasi,
                'subjudul' => $pengaturan->subjudul,
                'lebar_kertas_struk' => $pengaturan->lebar_kertas_struk,
            ];
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $pengguna ? [
                    'id' => $pengguna->id,
                    'name' => $pengguna->name,
                    'nama_pengguna' => $pengguna->nama_pengguna,
                    'email' => $pengguna->email,
                    'peran' => $pengguna->peran?->value ?? (string) $pengguna->peran,
                    'aktif' => (bool) $pengguna->aktif,
                ] : null,
            ],
            'pengaturanKoperasi' => $pengaturanRingkas,
            'flash' => [
                'sukses' => fn () => $request->session()->get('sukses'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
