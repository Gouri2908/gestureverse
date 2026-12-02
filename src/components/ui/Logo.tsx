import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gv-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#F0ABFC" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#gv-logo)" opacity="0.16" />
      <path d="M16 44c6-14 12-22 16-22s4 8 10 2" stroke="url(#gv-logo)" strokeWidth="5.5" fill="none" strokeLinecap="round" />
      <circle cx="46" cy="20" r="5" fill="#67E8F9" />
    </svg>
  );
}

export function Logo({ className, to = '/' }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={cn('group flex items-center gap-2.5', className)} aria-label="GESTUREVERSE home">
      <LogoMark className="size-9 transition-transform duration-300 group-hover:rotate-[-8deg]" />
      <span className="font-display text-lg font-bold tracking-[0.14em]">
        GESTURE<span className="text-gradient">VERSE</span>
      </span>
    </Link>
  );
}
