'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const hiddenPrefixes = ['/admin', '/auth'];
const hiddenPaths = ['/unauthorized'];

const actions = [
  { href: '/emergency', label: 'Emergency', activeTone: 'bg-red-600 text-white', idleTone: 'border-red-200 bg-red-50 text-red-700' },
  { href: '/find-help', label: 'Find Help', activeTone: 'bg-green-700 text-white', idleTone: 'border-green-200 bg-green-50 text-green-800' },
  { href: '/helplines', label: 'Helplines', activeTone: 'bg-slate-950 text-white', idleTone: 'border-black/10 bg-white text-slate-900' },
  { href: '/partner-signup?type=ngo', label: 'Request', activeTone: 'bg-slate-950 text-white', idleTone: 'border-black/10 bg-white text-slate-900' },
];

export default function MobileActionDock() {
  const pathname = usePathname();
  const shouldHide = hiddenPrefixes.some((prefix) => pathname.startsWith(prefix)) || hiddenPaths.includes(pathname);

  if (shouldHide) return null;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-white/95 px-2 pb-[calc(env(safe-area-inset-bottom)+0.45rem)] pt-2 shadow-2xl shadow-slate-950/20 backdrop-blur md:hidden" aria-label="Mobile quick actions">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5">
        {actions.map((action) => {
          const active = pathname === action.href || (action.href !== '/' && pathname.startsWith(action.href.split('?')[0]));
          return (
            <Link
              key={action.href}
              href={action.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 items-center justify-center rounded-2xl border px-2 text-center text-[0.72rem] font-black leading-tight transition active:scale-[0.97] ${
                active ? `${action.activeTone} border-transparent shadow-md` : action.idleTone
              }`}
            >
              {action.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
