<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('produk', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kategori_produk_id')->constrained('kategori_produk');
            $table->foreignId('satuan_produk_id')->constrained('satuan_produk');
            $table->string('kode_sku')->unique();
            $table->string('barcode')->nullable()->unique();
            $table->string('nama')->index();
            $table->unsignedBigInteger('harga_beli')->default(0);
            $table->unsignedBigInteger('harga_jual');
            $table->integer('stok')->default(0);
            $table->unsignedInteger('stok_minimum')->default(5);
            $table->boolean('aktif')->default(true)->index();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('produk');
    }
};
