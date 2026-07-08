'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const hiddenPrefixes = ['/admin', '/auth'];
const hiddenPaths = ['/unauthorized'];

const requestLinks = [
  { href: '/partner-signup?type=ngo', label: 'Submit NGO request' },
  { href: '/organiser-signup', label: 'Submit organiser request' },
  { href: '/volunteer-signup?type=volunteer', label: 'Submit volunteer request' },
];

export default function PublicFooter() {
  const pathname = usePathname();
  const shouldHide = hiddenPrefixes.some((prefix) => pathname.startsWith(prefix)) || hiddenPaths.includes(pathname);

  if (shouldHide) return null;

  return (
    <footer className="border-t border-black/10 bg-slate-950 pb-20 text-white md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.1fr_0.9fr_0.8fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <img src="/nest-logo.png" alt="" className="h-12 w-12 rounded-full object-contain" />
            <div>
              <p className="font-black">NEST Animal Help</p>
              <p className="text-sm text-slate-300">Network for Emergency Support and Treatment</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
            Emergency animal-help routing, public rescue information, guides, and organiser submissions for India.
          </p>
          <div className="mt-3 space-y-1 text-sm text-slate-300">
            <p>Contact:</p>
            <a href="mailto:sales@marketingstudios.in" className="block font-semibold text-white hover:underline">sales@marketingstudios.in</a>
            <a href="mailto:valan.dj@gmail.com" className="block font-semibold text-white hover:underline">valan.dj@gmail.com</a>
          </div>
        </div>

        <div>
          <p className="text-sm font-black uppercase tracking-wide text-green-300">Submit request</p>
          <div className="mt-4 space-y-2">
            {requestLinks.map((item) => (
              <Link key={item.href} href={item.href} className="block rounded-lg bg-white/6 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/12">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-black uppercase tracking-wide text-green-300">Legal</p>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <Link href="/privacy" className="block hover:text-white hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="block hover:text-white hover:underline">Terms and Conditions</Link>
            <Link href="/legal" className="block hover:text-white hover:underline">Legal Help</Link>
          </div>
          <p className="mt-6 text-xs leading-5 text-slate-400">
            NEST provides information and routing support. Emergency availability depends on responders, clinics, and local services.
          </p>
        </div>
      </div>
    </footer>
  );
}
