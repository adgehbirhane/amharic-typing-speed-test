import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6 py-8">
      <div className="w-full max-w-md text-center">
        <p className="text-6xl font-bold text-error">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-main">ገጹ አልተገኘም</h1>
        <p className="mt-2 text-sub">Page not found</p>
        <Link href="/" className="btn-primary mt-6">
          መተየብ ጀምር
        </Link>
      </div>
    </div>
  );
}
