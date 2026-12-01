import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <p className="font-display text-8xl font-extrabold text-[#FF6B2C] leading-none">404</p>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#101827] mt-3">
        Out Of Bounds!
      </h1>
      <p className="text-sm text-slate-500 max-w-md mt-2 mb-7">
        The page you are looking for doesn&apos;t exist or may have been moved. Let&apos;s get you back onto the pitch.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-[#101827] px-6 py-3 text-sm font-bold text-white hover:bg-[#FF6B2C] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
