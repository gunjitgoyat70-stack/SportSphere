import { Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore our trending sports gear.',
  actionLabel = 'Explore Shop',
  actionTo = '/shop',
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center rounded-2xl bg-white border border-slate-200/80 p-10 sm:p-14 shadow-card">
      <div className="h-16 w-16 rounded-2xl bg-[#FFF0E9] text-[#FF6B2C] flex items-center justify-center mb-4">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-xl font-bold text-[#101827] mb-2">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">{description}</p>
      {onAction ? (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow"
        >
          {actionLabel}
        </button>
      ) : (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#E85A1B] transition-all shadow-orangeGlow"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
