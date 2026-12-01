<?php

namespace App\Services;

use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class LayananAktivitas
{
    public function catat(
        ?User $pengguna,
        string $modul,
        string $aksi,
        string $deskripsi,
        ?Model $subjek = null,
        array $metadata = [],
        ?Request $request = null,
    ): LogAktivitas {
        $penggunaAktif = $pengguna ?? auth()->user();
        $permintaan = $request ?? (app()->bound('request') ? request() : null);

        return LogAktivitas::query()->create([
            'pengguna_id' => $penggunaAktif?->id,
            'nama_pengguna' => $penggunaAktif?->name ?? 'Sistem',
            'peran_pengguna' => $penggunaAktif?->peran?->value ?? (is_string($penggunaAktif?->peran) ? $penggunaAktif->peran : null),
            'modul' => $modul,
            'aksi' => $aksi,
            'deskripsi' => $deskripsi,
            'subjek_tipe' => $subjek ? $subjek::class : null,
            'subjek_id' => $subjek?->getKey(),
            'metadata' => empty($metadata) ? null : $metadata,
            'ip_address' => $permintaan?->ip(),
            'user_agent' => $permintaan?->userAgent(),
            'created_at' => now(),
        ]);
    }
}
