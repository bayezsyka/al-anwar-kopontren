import MobileTopbar from '@/Components/Layout/MobileTopbar';
import PageHeader from '@/Components/Layout/PageHeader';
import Sidebar from '@/Components/Layout/Sidebar';
import { router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowLeftRight,
    BarChart3,
    BookOpen,
    CheckCircle2,
    CreditCard,
    LayoutDashboard,
    Package,
    Scale,
    Settings,
    ShoppingBag,
    Tags,
    Users,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';

export default function AuthenticatedLayout({ judul, header, aksiKanan, children }) {
    const { auth, pengaturanKoperasi, flash } = usePage().props;
    const user = auth?.user;
    const adalahAdmin = user?.peran === 'admin';
    const judulHalaman = judul || header;

    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Inisialisasi sinkron dari localStorage untuk mencegah kedipan saat refresh
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.localStorage.getItem('kopontren.sidebar.collapsed') === 'true';
        }
        return false;
    });

    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.localStorage.getItem('kopontren.tema.gelap') === 'true';
        }
        return false;
    });

    const toggleSidebarCollapse = () => {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('kopontren.sidebar.collapsed', String(next));
            }
            return next;
        });
    };

    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('kopontren.tema.gelap', String(next));
                document.documentElement.classList.toggle('dark', next);
            }
            return next;
        });
    };

    const groups = [
        {
            title: 'Operasional',
            items: [
                ...(adalahAdmin
                    ? [
                          {
                              label: 'Dashboard',
                              href: route('dashboard'),
                              aktif: route().current('dashboard'),
                              ikon: LayoutDashboard,
                          },
                      ]
                    : []),
                {
                    label: 'Kasir',
                    href: route('kasir.index'),
                    aktif: route().current('kasir.*'),
                    ikon: ShoppingBag,
                },
                {
                    label: 'Pembayaran',
                    href: route('pembayaran.index'),
                    aktif: route().current('pembayaran.*'),
                    ikon: CreditCard,
                },
            ],
        },
        ...(adalahAdmin
            ? [
                  {
                      title: 'Master Data',
                      items: [
                          {
                              label: 'Kategori Produk',
                              href: route('master.kategori-produk.index'),
                              aktif: route().current('master.kategori-produk.*'),
                              ikon: Tags,
                          },
                          {
                              label: 'Satuan Produk',
                              href: route('master.satuan-produk.index'),
                              aktif: route().current('master.satuan-produk.*'),
                              ikon: Scale,
                          },
                          {
                              label: 'Kategori Keuangan',
                              href: route('master.kategori-keuangan.index'),
                              aktif: route().current('master.kategori-keuangan.*'),
                              ikon: BookOpen,
                          },
                      ],
                  },
                  {
                      title: 'Katalog & Stok',
                      items: [
                          {
                              label: 'Produk',
                              href: route('produk.index'),
                              aktif: route().current('produk.*'),
                              ikon: Package,
                          },
                          {
                              label: 'Inventaris',
                              href: route('inventaris.index'),
                              aktif: route().current('inventaris.*'),
                              ikon: ArrowLeftRight,
                          },
                      ],
                  },
                  {
                      title: 'Laporan & Keuangan',
                      items: [
                          {
                              label: 'Laporan Penjualan',
                              href: route('laporan.index'),
                              aktif: route().current('laporan.*'),
                              ikon: BarChart3,
                          },
                          {
                              label: 'Keuangan',
                              href: route('keuangan.index'),
                              aktif: route().current('keuangan.*'),
                              ikon: Wallet,
                          },
                      ],
                  },
                  {
                      title: 'Sistem',
                      items: [
                          {
                              label: 'Manajemen Akun',
                              href: route('pengguna.index'),
                              aktif: route().current('pengguna.*'),
                              ikon: Users,
                          },
                          {
                              label: 'Log Aktivitas',
                              href: route('aktivitas.index'),
                              aktif: route().current('aktivitas.*'),
                              ikon: Activity,
                          },
                          {
                              label: 'Pengaturan',
                              href: route('pengaturan.index'),
                              aktif: route().current('pengaturan.*'),
                              ikon: Settings,
                          },
                      ],
                  },
              ]
            : []),
    ];

    const keluar = () => {
        router.post(route('logout'));
    };

    return (
        <div className="min-h-screen overflow-x-clip bg-[#f8faf9] text-slate-900 antialiased transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                collapsed={sidebarCollapsed}
                onToggleCollapse={toggleSidebarCollapse}
                groups={groups}
                brandName={pengaturanKoperasi?.nama_koperasi || 'Kopontren Al-Anwar'}
                homeHref={adalahAdmin ? route('dashboard') : route('kasir.index')}
                user={user}
                isDark={isDark}
                onToggleTheme={toggleTheme}
                onLogout={keluar}
            />

            <div
                className={`flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ${
                    sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
                }`}
            >
                <MobileTopbar
                    title={typeof judulHalaman === 'string' ? judulHalaman : 'POS'}
                    roleLabel={adalahAdmin ? 'Admin' : 'Kasir'}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
                    <PageHeader title={judulHalaman}>{aksiKanan}</PageHeader>

                    {flash?.sukses && (
                        <div className="no-print mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{flash.sukses}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div className="no-print mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/60 dark:text-rose-300">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{flash.error}</span>
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
