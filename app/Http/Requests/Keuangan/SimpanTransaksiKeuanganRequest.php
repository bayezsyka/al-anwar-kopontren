<?php

namespace App\Http\Requests\Keuangan;

use App\Enums\JenisTransaksiKeuangan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanTransaksiKeuanganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'jenis' => ['required', Rule::in(JenisTransaksiKeuangan::daftarNilai())],
            'kategori' => ['required', 'string', 'max:100'],
            'nominal' => ['required', 'integer', 'min:1'],
            'tanggal_transaksi' => ['required', 'date'],
            'keterangan' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'jenis.required' => 'Jenis transaksi keuangan wajib dipilih.',
            'kategori.required' => 'Kategori transaksi wajib diisi.',
            'nominal.required' => 'Nominal wajib diisi.',
            'nominal.min' => 'Nominal harus lebih dari Rp 0.',
            'tanggal_transaksi.required' => 'Tanggal transaksi wajib diisi.',
        ];
    }
}
