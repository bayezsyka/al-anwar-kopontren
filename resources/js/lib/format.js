export function formatRupiah(nominal) {
    const nilai = Number(nominal || 0);
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(nilai);
}

export function formatTanggal(nilai) {
    if (!nilai) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(nilai));
}

export function formatWaktu(nilai) {
    if (!nilai) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(nilai));
}

export function buatUuidKlien() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `kpt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function labelMetodePembayaran(metode) {
    switch (metode) {
        case 'tunai':
            return 'Tunai';
        case 'transfer':
            return 'Transfer Bank';
        case 'qris':
            return 'QRIS';
        default:
            return metode || '-';
    }
}

export function infoStatusPembayaran(status) {
    switch (status) {
        case 'lunas':
            return {
                label: 'Lunas',
                kelas: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
            };
        case 'menunggu_konfirmasi':
            return {
                label: 'Menunggu Konfirmasi',
                kelas: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
            };
        case 'dibatalkan':
            return {
                label: 'Dibatalkan',
                kelas: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
            };
        default:
            return {
                label: status || '-',
                kelas: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
            };
    }
}

export function infoStatusPenjualan(status) {
    switch (status) {
        case 'selesai':
            return {
                label: 'Selesai',
                kelas: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
            };
        case 'menunggu_pembayaran':
            return {
                label: 'Menunggu Pembayaran',
                kelas: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
            };
        case 'dibatalkan':
            return {
                label: 'Dibatalkan',
                kelas: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
            };
        default:
            return {
                label: status || '-',
                kelas: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
            };
    }
}
