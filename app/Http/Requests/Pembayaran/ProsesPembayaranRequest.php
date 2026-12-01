<?php

namespace App\Http\Requests\Pembayaran;

use App\Enums\MetodePembayaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProsesPembayaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        $pengguna = $this->user();

        return $pengguna && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }

    public function rules(): array
    {
        return [
            'metode' => ['required', Rule::in(MetodePembayaran::daftarNilai())],
            'nominal_dibayar' => ['nullable', 'integer', 'min:0'],
            'nomor_referensi' => ['nullable', 'string', 'max:120'],
            'referensi_eksternal' => ['nullable', 'string', 'max:120'],
            'konfirmasi_sekarang' => ['sometimes', 'boolean'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ];
    }
}
