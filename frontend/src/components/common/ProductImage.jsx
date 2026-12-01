import { useState } from 'react';
import { Dumbbell } from 'lucide-react';

export default function ProductImage({ src, alt, className = '', category = '' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#101827] via-[#1A2438] to-[#252B36] text-white p-4 text-center ${className}`}
      >
        <div className="h-12 w-12 rounded-2xl bg-[#FF6B2C]/20 border border-[#FF6B2C]/40 flex items-center justify-center mb-2">
          <Dumbbell className="h-6 w-6 text-[#FF6B2C]" />
        </div>
        <span className="text-xs font-semibold tracking-wider uppercase text-slate-300 line-clamp-1">
          {category || 'SportSphere Pro'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
