export default function PageHeader({ title, children }) {
    if (!title && !children) {
        return null;
    }

    return (
        <div className="no-print mb-4 flex flex-col gap-3 border-b border-slate-200 pb-4 transition-colors dark:border-slate-800 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:pb-5">
            <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    {title}
                </h1>
            </div>
            {children && (
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {children}
                </div>
            )}
        </div>
    );
}
