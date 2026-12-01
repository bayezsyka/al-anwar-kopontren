<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengaturanKoperasi extends Model
{
    protected $table = 'pengaturan_koperasi';

    protected $fillable = [
        'nama_koperasi',
        'subjudul',
        'alamat',
        'telepon',
        'email',
        'lebar_kertas_struk',
        'header_struk',
        'footer_struk',
        'tampilkan_logo_struk',
        'tampilkan_kasir_struk',
        'info_rekening_transfer',
        'info_qris',
        'ambang_stok_menipis_default',
    ];

    protected function casts(): array
    {
        return [
            'tampilkan_logo_struk' => 'boolean',
            'tampilkan_kasir_struk' => 'boolean',
            'ambang_stok_menipis_default' => 'integer',
        ];
    }

    public static function ambilAktif(): self
    {
        return self::query()->firstOrCreate(
            [],
            [
                'nama_koperasi' => 'Kopontren Al-Anwar',
                'subjudul' => 'Koperasi Pondok Pesantren Al-Anwar Pakijangan',
                'alamat' => 'Jl. Raya Pakijangan No. 08, Bulakamba, Brebes, Jawa Tengah',
                'telepon' => '(0283) 870290',
                'lebar_kertas_struk' => '58mm',
                'header_struk' => 'Unit Usaha Mandiri Pesantren',
                'footer_struk' => 'Terima kasih atas kunjungan Anda. Barakallahu fiikum.',
                'tampilkan_logo_struk' => false,
                'tampilkan_kasir_struk' => true,
                'info_rekening_transfer' => 'BSI 7123456789 a.n. Kopontren Al-Anwar Pakijangan',
                'info_qris' => 'QRIS Kopontren Al-Anwar Pakijangan (NMID: ID102030405060)',
                'ambang_stok_menipis_default' => 5,
            ]
        );
    }
}
