import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            manifest: {
                name: 'Kopontren Al-Anwar POS',
                short_name: 'Kopontren',
                description: 'Aplikasi POS Koperasi Pondok Pesantren Al-Anwar',
                start_url: '/kasir',
                display: 'standalone',
                background_color: '#f8faf9',
                theme_color: '#047857',
                icons: [
                    {
                        src: '/images/logo.webp',
                        sizes: '192x192',
                        type: 'image/webp'
                    },
                    {
                        src: '/images/logo.webp',
                        sizes: '512x512',
                        type: 'image/webp'
                    }
                ]
            },
            devOptions: {
                enabled: true
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}']
            }
        })


    ],
});

