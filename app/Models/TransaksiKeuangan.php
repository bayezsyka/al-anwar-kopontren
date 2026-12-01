<?php

namespace App\Models;

use App\Enums\JenisTransaksiKeuangan;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TransaksiKeuangan extends Model
{
    protected $table = 'transaksi_keuangan';

    protected $fillable = [
        'kode_keuangan',
        'jenis',
        'kategori',
        'nominal',
        'tanggal_transaksi',
        'penjualan_id',
        'pencatat_id',
        'keterangan',
    ];

    protected function casts(): array
    {
        return [
            'jenis' => JenisTransaksiKeuangan::class,
            'nominal' => 'integer',
            'tanggal_transaksi' => 'date',
        ];
    }

    public function penjualan(): BelongsTo
    {
        return $this->belongsTo(Penjualan::class, 'penjualan_id');
    }

    public function pencatat(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pencatat_id');
    }
}
