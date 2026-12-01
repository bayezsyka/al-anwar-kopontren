<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('batch_inventaris', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produk_id')->constrained('produk')->cascadeOnDelete();
            $table->string('nomor_batch', 80);
            $table->date('tanggal_masuk')->index();
            $table->date('tanggal_kedaluwarsa')->nullable()->index();
            $table->unsignedInteger('jumlah_awal');
            $table->unsignedInteger('jumlah_sisa')->default(0);
            $table->unsignedBigInteger('harga_beli')->default(0);
            $table->string('lokasi', 20)->default('display')->index();
            $table->string('status', 20)->default('aktif')->index();
            $table->timestamps();

            $table->index(['produk_id', 'lokasi', 'status']);
        });

        Schema::create('alokasi_batch_penjualan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('detail_penjualan_id')->constrained('detail_penjualan')->cascadeOnDelete();
            $table->foreignId('batch_inventaris_id')->constrained('batch_inventaris')->cascadeOnDelete();
            $table->unsignedInteger('jumlah');
            $table->timestamps();
        });

        Schema::table('mutasi_stok', function (Blueprint $table) {
            $table->foreignId('batch_inventaris_id')
                ->nullable()
                ->after('produk_id')
                ->constrained('batch_inventaris')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('mutasi_stok', function (Blueprint $table) {
            $table->dropConstrainedForeignId('batch_inventaris_id');
        });
        Schema::dropIfExists('alokasi_batch_penjualan');
        Schema::dropIfExists('batch_inventaris');
    }
};
