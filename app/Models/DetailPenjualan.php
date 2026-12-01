<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DetailPenjualan extends Model
{
    protected $table = 'detail_penjualan';

    protected $fillable = [
        'penjualan_id',
        'produk_id',
        'nama_produk',
        'barcode_produk',
        'satuan_produk',
        'harga_beli_satuan',
        'harga_jual_satuan',
        'jumlah',
        'subtotal',
        'subtotal_hpp',
    ];

    protected function casts(): array
    {
        return [
            'harga_beli_satuan' => 'integer',
            'harga_jual_satuan' => 'integer',
            'jumlah' => 'integer',
            'subtotal' => 'integer',
            'subtotal_hpp' => 'integer',
        ];
    }

    public function penjualan(): BelongsTo
    {
        return $this->belongsTo(Penjualan::class, 'penjualan_id');
    }

    public function produk(): BelongsTo
    {
        return $this->belongsTo(Produk::class, 'produk_id')->withTrashed();
    }

    public function alokasiBatch(): HasMany
    {
        return $this->hasMany(AlokasiBatchPenjualan::class, 'detail_penjualan_id');
    }
}
