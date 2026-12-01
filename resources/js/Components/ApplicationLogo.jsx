export default function ApplicationLogo({ className = 'h-10 w-10' }) {
    return (
        <img
            src="/images/logo.png"
            alt="Logo Kopontren Al-Anwar"
            className={`object-contain ${className}`}
        />
    );
}
