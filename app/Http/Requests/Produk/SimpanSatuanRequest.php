<?php

namespace App\Http\Requests\Produk;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanSatuanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        $satuanId = $this->route('satuan')?->id;

        return [
            'nama' => ['required', 'string', 'max:50', Rule::unique('satuan_produk', 'nama')->ignore($satuanId)],
            'singkatan' => ['required', 'string', 'max:20'],
        ];
    }
}
