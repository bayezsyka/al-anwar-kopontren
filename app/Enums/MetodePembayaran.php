<?php

namespace App\Enums;

enum MetodePembayaran: string
{
    case Tunai = 'tunai';
    case Transfer = 'transfer';
    case Qris = 'qris';

    public function label(): string
    {
        return match ($this) {
            self::Tunai => 'Tunai',
            self::Transfer => 'Transfer Bank',
            self::Qris => 'QRIS',
        };
    }

    public static function daftarNilai(): array
    {
        return array_column(self::cases(), 'value');
    }
}
