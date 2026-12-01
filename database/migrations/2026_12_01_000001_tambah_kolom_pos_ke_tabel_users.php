<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('nama_pengguna')->nullable()->unique()->after('name');
            $table->string('peran')->default('kasir')->index()->after('email');
            $table->boolean('aktif')->default(true)->index()->after('peran');
            $table->timestamp('terakhir_login_pada')->nullable()->after('aktif');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['nama_pengguna', 'peran', 'aktif', 'terakhir_login_pada']);
        });
    }
};
