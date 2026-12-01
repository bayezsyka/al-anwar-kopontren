import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Kopontren Al-Anwar';

// Mencegah nilai input angka berubah tidak sengaja saat scroll mouse
if (typeof document !== 'undefined') {
    document.addEventListener(
        'wheel',
        () => {
            const aktif = document.activeElement;
            if (aktif && aktif.tagName === 'INPUT' && aktif.type === 'number') {
                aktif.blur();
            }
        },
        { passive: true },
    );
}

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#047857',
    },
});
