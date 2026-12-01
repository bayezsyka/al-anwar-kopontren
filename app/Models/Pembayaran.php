<?php

namespace App\Models;

use App\Enums\MetodePembayaran;
use App\Enums\StatusPembayaran;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    protected $fillable = [
        'kode_pembayaran',
        'penjualan_id',
        'metode',
        'status',
        'nominal_tagihan',
        'nominal_dibayar',
        'kembalian',
        'nomor_referensi',
        'referensi_eksternal',
        'dikonfirmasi_oleh',
        'waktu_konfirmasi',
        'catatan',
    ];

    protected function casts(): array
    {
        return [
            'metode' => MetodePembayaran::class,
            'status' => StatusPembayaran::class,
            'nominal_tagihan' => 'integer',
            'nominal_dibayar' => 'integer',
            'kembalian' => 'integer',
            'waktu_konfirmasi' => 'datetime',
        ];
    }

    public function penjualan(): BelongsTo
    {
        return $this->belongsTo(Penjualan::class, 'penjualan_id');
    }

    public function pengonfirmasi(): BelongsTo
    {
        return $this->belongsTo(User::class, 'dikonfirmasi_oleh');
    }
}
