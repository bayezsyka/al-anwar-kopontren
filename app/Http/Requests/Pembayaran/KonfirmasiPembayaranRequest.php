<?php

namespace App\Http\Requests\Pembayaran;

use Illuminate\Foundation\Http\FormRequest;

class KonfirmasiPembayaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        $pengguna = $this->user();

        return $pengguna && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }

    public function rules(): array
    {
        return [
            'nomor_referensi' => ['nullable', 'string', 'max:120'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ];
    }
}
