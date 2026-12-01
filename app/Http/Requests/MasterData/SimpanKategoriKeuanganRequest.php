<?php

namespace App\Http\Requests\MasterData;

use App\Enums\JenisTransaksiKeuangan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKategoriKeuanganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        $kategoriId = $this->route('kategoriKeuangan')?->id;

        return [
            'nama' => [
                'required',
                'string',
                'max:100',
                Rule::unique('kategori_keuangan', 'nama')
                    ->where(fn ($query) => $query->where('jenis', $this->input('jenis')))
                    ->ignore($kategoriId),
            ],
            'jenis' => ['required', Rule::in(JenisTransaksiKeuangan::daftarNilai())],
            'keterangan' => ['nullable', 'string', 'max:255'],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama.required' => 'Nama kategori keuangan wajib diisi.',
            'nama.unique' => 'Kategori keuangan dengan jenis yang sama sudah terdaftar.',
            'jenis.required' => 'Jenis kategori wajib dipilih.',
        ];
    }
}
