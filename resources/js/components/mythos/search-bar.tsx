type Props = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    resultCount?: number;
};

export default function SearchBar({
    value,
    onChange,
    placeholder = 'Search the archive',
    resultCount,
}: Props) {
    return (
        <div className="w-full max-w-xl">
            <label htmlFor="archive-search" className="sr-only">
                {placeholder}
            </label>

            <div className="relative">
                <svg
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-archive-gold"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20 L16 16" />
                </svg>

                <input
                    id="archive-search"
                    type="search"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete="off"
                    className="w-full border border-archive-bronze bg-archive-panel py-3 pr-12 pl-11 font-sans text-sm text-archive-parchment transition outline-none placeholder:text-archive-parchment/40 focus:border-archive-gold [&::-webkit-search-cancel-button]:hidden"
                />

                {value && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-4 -translate-y-1/2 text-xs text-archive-gold hover:text-archive-parchment"
                    >
                        Clear
                    </button>
                )}
            </div>

            {value && resultCount !== undefined && (
                <p className="mt-2 font-sans text-xs text-archive-parchment/60">
                    {resultCount === 0
                        ? `No entries match "${value}".`
                        : `${resultCount} ${resultCount === 1 ? 'entry' : 'entries'} found`}
                </p>
            )}
        </div>
    );
}
