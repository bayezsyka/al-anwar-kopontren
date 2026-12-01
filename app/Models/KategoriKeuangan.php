<?php

namespace App\Models;

use App\Enums\JenisTransaksiKeuangan;
use Illuminate\Database\Eloquent\Model;

class KategoriKeuangan extends Model
{
    protected $table = 'kategori_keuangan';

    protected $fillable = [
        'nama',
        'jenis',
        'keterangan',
        'aktif',
    ];

    protected function casts(): array
    {
        return [
            'jenis' => JenisTransaksiKeuangan::class,
            'aktif' => 'boolean',
        ];
    }
}
