<?php

namespace App\Models;

use App\Enums\StatusPenjualan;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Penjualan extends Model
{
    protected $table = 'penjualan';

    protected $fillable = [
        'kode_transaksi',
        'kunci_idempotensi',
        'kasir_id',
        'referensi_pelanggan_eksternal',
        'tipe_pelanggan_eksternal',
        'nama_pelanggan',
        'sumber_transaksi',
        'subtotal',
        'diskon',
        'total_akhir',
        'total_hpp',
        'status',
        'catatan',
        'waktu_transaksi',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'diskon' => 'integer',
            'total_akhir' => 'integer',
            'total_hpp' => 'integer',
            'status' => StatusPenjualan::class,
            'waktu_transaksi' => 'datetime',
        ];
    }

    public function kasir(): BelongsTo
    {
        return $this->belongsTo(User::class, 'kasir_id');
    }

    public function detailPenjualan(): HasMany
    {
        return $this->hasMany(DetailPenjualan::class, 'penjualan_id');
    }

    public function pembayaran(): HasOne
    {
        return $this->hasOne(Pembayaran::class, 'penjualan_id')->latestOfMany();
    }

    public function daftarPembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class, 'penjualan_id');
    }

    public function transaksiKeuangan(): HasOne
    {
        return $this->hasOne(TransaksiKeuangan::class, 'penjualan_id');
    }
}
