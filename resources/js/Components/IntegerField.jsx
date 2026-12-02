const digit = (text) => text.replace(/\D/g, '');
const kelompok = (text) => text.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export default function IntegerField({ id, label, value, onChange, error }) {
    const tampilan = kelompok(String(value ?? ''));

    function ubah(input, teks, posisi) {
        const semuaDigit = digit(teks);
        const angka = semuaDigit.replace(/^0+(?=\d)/, '');
        const sebelumKursor = Math.max(0, digit(teks.slice(0, posisi)).length - (semuaDigit.length - angka.length));
        const hasil = kelompok(angka);
        let kursor = 0;
        for (let sisa = sebelumKursor; sisa > 0 && kursor < hasil.length; kursor++) {
            if (hasil[kursor] !== '.') sisa--;
        }

        onChange(angka);
        requestAnimationFrame(() => {
            if (document.activeElement === input && input.value === hasil) {
                input.setSelectionRange(kursor, kursor);
            }
        });
    }

    return (
        <div className="min-w-0">
            <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
            </label>
            <input
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={tampilan}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                onKeyDown={(event) => {
                    if (event.ctrlKey || event.metaKey || event.altKey) return;
                    if (event.key.length === 1 && !/^\d$/.test(event.key)) event.preventDefault();

                    const input = event.currentTarget;
                    const posisi = input.selectionStart;
                    if (posisi !== input.selectionEnd) return;
                    if (event.key === 'Backspace' && tampilan[posisi - 1] === '.') {
                        input.setSelectionRange(posisi - 1, posisi - 1);
                    } else if (event.key === 'Delete' && tampilan[posisi] === '.') {
                        input.setSelectionRange(posisi + 1, posisi + 1);
                    }
                }}
                onChange={(event) => {
                    const input = event.currentTarget;
                    const tambahan = event.nativeEvent.data;
                    if (/[^\d.]/.test(input.value) || (tambahan && /\D/.test(tambahan))) return;
                    ubah(input, input.value, input.selectionStart);
                }}
                onPaste={(event) => {
                    event.preventDefault();
                    const teks = event.clipboardData.getData('text').trim();
                    if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(teks)) return;
                    const input = event.currentTarget;
                    const awal = input.selectionStart;
                    ubah(input, tampilan.slice(0, awal) + teks + tampilan.slice(input.selectionEnd), awal + teks.length);
                }}
                className="mt-1 min-h-11 w-full rounded-lg border-slate-500 text-base tabular-nums focus:border-[#0c253b] focus:ring-[#0c253b] dark:border-slate-400 dark:focus:border-[#97ad82] dark:focus:ring-[#97ad82]"
            />
            {error && <p id={`${id}-error`} className="mt-1 text-xs text-rose-700 dark:text-rose-300">{error}</p>}
        </div>
    );
}