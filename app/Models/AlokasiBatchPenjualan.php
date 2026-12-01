<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AlokasiBatchPenjualan extends Model
{
    protected $table = 'alokasi_batch_penjualan';

    protected $fillable = [
        'detail_penjualan_id',
        'batch_inventaris_id',
        'jumlah',
    ];

    protected function casts(): array
    {
        return [
            'jumlah' => 'integer',
        ];
    }

    public function detailPenjualan(): BelongsTo
    {
        return $this->belongsTo(DetailPenjualan::class, 'detail_penjualan_id');
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(BatchInventaris::class, 'batch_inventaris_id');
    }
}
