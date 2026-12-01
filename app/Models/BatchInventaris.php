<?php

namespace App\Models;

use App\Enums\LokasiStok;
use App\Enums\StatusBatch;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BatchInventaris extends Model
{
    protected $table = 'batch_inventaris';

    protected $fillable = [
        'produk_id',
        'nomor_batch',
        'tanggal_masuk',
        'tanggal_kedaluwarsa',
        'jumlah_awal',
        'jumlah_sisa',
        'harga_beli',
        'lokasi',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_masuk' => 'date',
            'tanggal_kedaluwarsa' => 'date',
            'jumlah_awal' => 'integer',
            'jumlah_sisa' => 'integer',
            'harga_beli' => 'integer',
            'lokasi' => LokasiStok::class,
            'status' => StatusBatch::class,
        ];
    }

    public function produk(): BelongsTo
    {
        return $this->belongsTo(Produk::class, 'produk_id')->withTrashed();
    }

    public function alokasiPenjualan(): HasMany
    {
        return $this->hasMany(AlokasiBatchPenjualan::class, 'batch_inventaris_id');
    }

    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('status', StatusBatch::Aktif)->where('jumlah_sisa', '>', 0);
    }

    public function scopeUrutanFefo(Builder $query): Builder
    {
        return $query
            ->orderByRaw('CASE WHEN tanggal_kedaluwarsa IS NULL THEN 1 ELSE 0 END ASC')
            ->orderBy('tanggal_kedaluwarsa', 'asc')
            ->orderBy('tanggal_masuk', 'asc')
            ->orderBy('id', 'asc');
    }
}
