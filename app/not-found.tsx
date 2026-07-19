import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-black px-4 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight">404 - Page Not Found</h1>
      <p className="text-sm text-neutral-500 mt-2 max-w-sm">
        The dental suite or coordinator page you requested does not exist.
      </p>
      <Link
        href="/"
        className="mt-6 px-6 py-3 bg-black text-white font-bold text-xs rounded-full hover:bg-neutral-800 transition-colors"
      >
        Return to Home Portal
      </Link>
    </div>
  );
}
