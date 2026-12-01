<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Produk extends Model
{
    use SoftDeletes;

    protected $table = 'produk';

    protected $fillable = [
        'kategori_produk_id',
        'satuan_produk_id',
        'kode_sku',
        'barcode',
        'nama',
        'foto',
        'harga_beli',
        'harga_jual',
        'stok',
        'stok_minimum',
        'aktif',
    ];

    protected $appends = [
        'foto_url',
    ];

    public function getFotoUrlAttribute(): ?string
    {
        if (! $this->foto) {
            return null;
        }

        if (str_starts_with($this->foto, 'http://') || str_starts_with($this->foto, 'https://') || str_starts_with($this->foto, '/')) {
            return $this->foto;
        }

        return asset('storage/' . ltrim($this->foto, '/'));
    }

    protected function casts(): array
    {
        return [
            'harga_beli' => 'integer',
            'harga_jual' => 'integer',
            'stok' => 'integer',
            'stok_minimum' => 'integer',
            'aktif' => 'boolean',
        ];
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriProduk::class, 'kategori_produk_id');
    }

    public function satuan(): BelongsTo
    {
        return $this->belongsTo(SatuanProduk::class, 'satuan_produk_id');
    }

    public function mutasiStok(): HasMany
    {
        return $this->hasMany(MutasiStok::class, 'produk_id');
    }

    public function batchInventaris(): HasMany
    {
        return $this->hasMany(BatchInventaris::class, 'produk_id');
    }

    public function detailPenjualan(): HasMany
    {
        return $this->hasMany(DetailPenjualan::class, 'produk_id');
    }

    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('aktif', true);
    }

    public function scopeStokMenipis(Builder $query): Builder
    {
        return $query->whereColumn('stok', '<=', 'stok_minimum');
    }

    public static function buatKodeSkuOtomatis(?int $kategoriProdukId = null): string
    {
        $kodeKategori = 'UMM';
        if ($kategoriProdukId) {
            $kategori = KategoriProduk::query()->find($kategoriProdukId);
            $bersih = preg_replace('/[^A-Z0-9]/', '', strtoupper((string) ($kategori?->kode ?? '')));
            if ($bersih !== '') {
                $kodeKategori = substr($bersih, 0, 6);
            }
        }

        $awalan = "KPT-{$kodeKategori}-";
        $jumlahEksisting = self::withTrashed()
            ->where('kode_sku', 'like', "{$awalan}%")
            ->count();

        $urutan = $jumlahEksisting + 1;
        do {
            $kandidat = $awalan . str_pad((string) $urutan, 3, '0', STR_PAD_LEFT);
            $urutan++;
        } while (self::withTrashed()->where('kode_sku', $kandidat)->exists());

        return $kandidat;
    }
}
