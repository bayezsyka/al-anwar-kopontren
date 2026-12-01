<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kategori_keuangan', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('jenis', 30)->index();
            $table->string('keterangan')->nullable();
            $table->boolean('aktif')->default(true)->index();
            $table->timestamps();

            $table->unique(['nama', 'jenis']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kategori_keuangan');
    }
};
