<?php

namespace App\Enums;

enum JenisTransaksiKeuangan: string
{
    case Pemasukan = 'pemasukan';
    case Pengeluaran = 'pengeluaran';

    public function label(): string
    {
        return match ($this) {
            self::Pemasukan => 'Pemasukan',
            self::Pengeluaran => 'Pengeluaran',
        };
    }

    public static function daftarNilai(): array
    {
        return array_column(self::cases(), 'value');
    }
}
