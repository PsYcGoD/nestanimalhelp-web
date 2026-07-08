'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { publicRoutes } from '@/lib/static-data';
import { getAdminUser, getCurrentUser, getRoleLabel, signOut, type UserRole } from '@/lib/supabase/auth';

type HeaderUser = {
  email: string;
  name: string;
  initials: string;
  avatarUrl: string | null;
  role: UserRole | null;
  canOpenPortal: boolean;
};

const hiddenPrefixes = ['/admin', '/auth'];
const hiddenPaths = ['/unauthorized'];

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [headerUser, setHeaderUser] = useState<HeaderUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const shouldHide = hiddenPrefixes.some((prefix) => pathname.startsWith(prefix)) || hiddenPaths.includes(pathname);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      if (shouldHide) {
        setLoading(false);
        return;
      }

      const user = await getCurrentUser();

      if (!active) return;

      if (!user) {
        setHeaderUser(null);
        setLoading(false);
        return;
      }

      const portalUser = await getAdminUser(user.id);
      const email = user.email || '';
      const name =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        email.split('@')[0] ||
        'Signed in';
      const nameParts = name.trim().split(/\s+/).filter(Boolean);
      const initials = [
        nameParts[0]?.[0] || email[0] || 'U',
        nameParts.length > 1 ? nameParts[nameParts.length - 1]?.[0] : '',
      ].join('').toUpperCase();

      if (!active) return;

      setHeaderUser({
        email,
        name,
        initials,
        avatarUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        role: portalUser?.role || null,
        canOpenPortal: Boolean(portalUser),
      });
      setLoading(false);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [pathname, shouldHide]);

  async function handleSignOut() {
    await signOut();
    setHeaderUser(null);
    setMenuOpen(false);
    router.refresh();
  }

  function navigateFromMenu(href: string) {
    setMenuOpen(false);
    router.push(href);
  }

  if (shouldHide) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2 sm:px-6 md:py-3 lg:px-8">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="NEST Animal Help home">
            <img src="/nest-logo.png" alt="" className="h-11 w-11 shrink-0 rounded-full object-contain shadow-sm sm:h-14 sm:w-14 md:h-16 md:w-16" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-black tracking-tight text-slate-950 sm:text-lg">NEST Animal Help</p>
              <p className="hidden text-xs font-medium text-slate-600 sm:block">Network for Emergency Support and Treatment</p>
            </div>
          </Link>

          <div className="relative flex shrink-0 items-center gap-2">
            {!loading && headerUser ? (
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-green-200 bg-green-50 text-sm font-black text-green-900 shadow-sm transition hover:bg-green-100 active:scale-[0.98]"
                aria-label="Open profile menu"
                aria-expanded={menuOpen}
              >
                {headerUser.avatarUrl ? (
                  <img src={headerUser.avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span>{headerUser.initials}</span>
                )}
              </button>
            ) : (
              !loading && (
                <Link href="/auth/login" className="rounded-full border border-green-700 px-3 py-2 text-sm font-bold text-green-800 hover:bg-green-50 sm:px-4">
                  Login
                </Link>
              )
            )}

            {menuOpen && headerUser && (
              <div className="absolute right-0 top-14 z-50 w-72 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl shadow-slate-950/15">
                <div className="border-b border-black/10 bg-green-50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-sm font-black text-green-900">
                      {headerUser.avatarUrl ? (
                        <img src={headerUser.avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span>{headerUser.initials}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-slate-950">{headerUser.name}</p>
                      <p className="truncate text-xs text-slate-600">{headerUser.email}</p>
                      <p className="mt-1 text-xs font-bold text-green-800">{getRoleLabel(headerUser.role)}</p>
                    </div>
                  </div>
                </div>

                <div className="p-2 text-sm font-semibold text-slate-700">
                  {headerUser.canOpenPortal && (
                    <button type="button" onClick={() => navigateFromMenu('/admin/dashboard')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50">
                      Dashboard
                    </button>
                  )}
                  <button type="button" onClick={() => navigateFromMenu('/profile')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50">
                    Profile update
                  </button>
                  <button type="button" onClick={() => navigateFromMenu('/settings')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-slate-50">
                    Settings
                  </button>
                  <div className="my-2 border-t border-black/10" />
                  <p className="px-3 py-1 text-xs font-black uppercase tracking-wide text-slate-400">Submit request</p>
                  <button type="button" onClick={() => navigateFromMenu('/partner-signup?type=ngo')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-green-50">
                    NGO / organisation request
                  </button>
                  <button type="button" onClick={() => navigateFromMenu('/organiser-signup')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-green-50">
                    Organiser request
                  </button>
                  <button type="button" onClick={() => navigateFromMenu('/volunteer-signup?type=volunteer')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-green-50">
                    Volunteer / helper request
                  </button>
                  <button type="button" onClick={() => navigateFromMenu('/auth/request-admin')} className="block w-full rounded-xl px-3 py-2 text-left hover:bg-green-50">
                    Content or moderator request
                  </button>
                  <div className="my-2 border-t border-black/10" />
                  <button onClick={handleSignOut} className="block w-full rounded-xl px-3 py-2 text-left font-bold text-red-600 hover:bg-red-50">
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hidden items-center gap-2 overflow-x-auto pb-1 md:flex">
          <nav className="flex min-w-max items-center gap-1 text-sm font-semibold text-slate-700">
            {publicRoutes.slice(0, 8).map((route) => (
              <Link key={route.href} href={route.href} className="rounded-full px-3 py-2 hover:bg-green-50 hover:text-green-800">
                {route.label}
              </Link>
            ))}
          </nav>
          <Link href="/emergency" className="ml-auto shrink-0 rounded-full bg-red-600 px-4 py-2 text-sm font-black text-white shadow-lg shadow-red-600/20 hover:bg-red-700">
            Emergency
          </Link>
        </div>
      </div>
    </header>
  );
}
