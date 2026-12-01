<?php

namespace App\Http\Requests\Inventaris;

use App\Enums\JenisMutasiStok;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanMutasiStokRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'produk_id' => ['required', 'exists:produk,id'],
            'jenis' => ['required', Rule::in([
                JenisMutasiStok::Masuk->value,
                JenisMutasiStok::Keluar->value,
                JenisMutasiStok::Penyesuaian->value,
            ])],
            'nilai' => ['required', 'integer', 'min:0'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'produk_id.required' => 'Produk wajib dipilih.',
            'jenis.required' => 'Jenis mutasi stok wajib dipilih.',
            'nilai.required' => 'Jumlah stok wajib diisi.',
            'nilai.min' => 'Jumlah stok tidak boleh bernilai negatif.',
        ];
    }
}
