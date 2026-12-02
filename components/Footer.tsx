export default function Footer() {
    return (
        <footer role="contentinfo" className="border-t border-gray-200 py-10 dark:border-white/10">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 font-mono text-xs text-gray-500 sm:flex-row md:px-12">
                <p>© {new Date().getFullYear()} Amal Thilakan</p>
                <p>Built with Next.js, Tailwind CSS &amp; Framer Motion</p>
            </div>
        </footer>
    );
}
