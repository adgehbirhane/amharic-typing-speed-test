import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center py-8 px-6">
      <div className="max-w-md w-full mx-auto text-center">
        <div className="space-y-6">
          {/* 404 Icon */}
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-full bg-sub-alt flex items-center justify-center">
              <span className="text-error text-4xl font-bold">404</span>
            </div>
          </div>

          {/* Text Content */}
          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-main amharic-text">
              ገጹ አልተገኘም
            </h1>
            <p className="text-lg text-sub">
              Page Not Found
            </p>
            <p className="text-sm text-sub">
              The page you are looking for doesn&apos;t exist or has been moved.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
            <Link href="/">
              <button className="config-button px-6 py-2 bg-main text-bg-color hover:opacity-80 transition-opacity rounded-lg">
                go home
              </button>
            </Link>
            <Link href="/">
              <button className="config-button px-6 py-2 bg-sub-alt hover:bg-main hover:text-bg-color transition-colors rounded-lg">
                start typing
              </button>
            </Link>
          </div>

          {/* Additional Help */}
          <div className="pt-4">
            <p className="text-xs text-sub">
              If you believe this is an error, please check the URL or navigate back to the homepage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}