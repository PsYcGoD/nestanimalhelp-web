'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser, signOut, type UserRole, getAdminUser, getRoleLabel } from '@/lib/supabase/auth';

const navigation: Array<{ name: string; href: string; icon: string; roles: UserRole[] }> = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: 'Overview', roles: ['super_admin', 'moderator', 'content_editor', 'organiser', 'organizer', 'ngo', 'helper', 'volunteer'] },
  { name: 'Legal Content', href: '/admin/legal', icon: 'Legal', roles: ['super_admin', 'content_editor'] },
  { name: 'Organizations', href: '/admin/organizations', icon: 'Orgs', roles: ['super_admin', 'moderator', 'ngo'] },
  { name: 'Volunteers', href: '/admin/volunteers', icon: 'Team', roles: ['super_admin', 'moderator', 'helper', 'volunteer', 'ngo'] },
  { name: 'Events', href: '/admin/events', icon: 'Events', roles: ['super_admin', 'content_editor', 'organiser', 'organizer', 'ngo'] },
  { name: 'Newsletter', href: '/admin/newsletter', icon: 'Email', roles: ['super_admin', 'moderator', 'content_editor', 'organiser', 'organizer', 'ngo'] },
  { name: 'Landing', href: '/admin/landing', icon: 'Landing', roles: ['super_admin', 'content_editor'] },
  { name: 'Live Updates', href: '/admin/live-updates', icon: 'Live', roles: ['super_admin', 'moderator', 'content_editor'] },
  { name: 'Guides', href: '/admin/guides', icon: 'Guides', roles: ['super_admin', 'content_editor'] },
  { name: 'Helplines', href: '/admin/helplines', icon: 'Phones', roles: ['super_admin', 'content_editor', 'moderator'] },
  { name: 'Reports', href: '/admin/reports', icon: 'Reports', roles: ['super_admin', 'moderator', 'helper', 'volunteer'] },
  { name: 'Settings', href: '/admin/settings', icon: 'Settings', roles: ['super_admin'] },
];

function canAccessPath(role: UserRole, pathname: string) {
  if (role === 'super_admin') return true;

  const route = navigation
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];

  if (!route) return pathname === '/admin';
  return route.roles.includes(role);
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  async function checkAuth() {
    const user = await getCurrentUser();
    if (!user) {
      router.push('/auth/login?redirectTo=' + pathname);
      return;
    }

    const adminUser = await getAdminUser(user.id);
    if (!adminUser) {
      router.push('/unauthorized');
      return;
    }

    if (!canAccessPath(adminUser.role, pathname)) {
      router.push('/admin/dashboard');
      return;
    }

    setUserEmail(user.email || null);
    setUserRole(adminUser.role);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAuth();
  }, []);

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const visibleNav = navigation.filter(item => 
    userRole === 'super_admin' || item.roles.includes(userRole!)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-lg">
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center px-5 border-b">
          <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="View NEST Animal Help website">
            <img src="/nest-logo.png" alt="" className="h-12 w-12 shrink-0 rounded-full object-contain" />
            <span className="min-w-0 text-xl font-black leading-tight text-gray-950">NEST Animal Help</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <Link
            href="/"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-semibold text-green-800 transition hover:bg-green-100"
          >
            <span>Home</span>
            <span>View website</span>
          </Link>
          {visibleNav.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                  isActive
                    ? 'bg-green-50 text-green-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-wide text-gray-400">{item.icon}</span>
                <span className="min-w-0 truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="shrink-0 border-t bg-white p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 shrink-0 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-700 font-semibold">
                {userEmail?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{userEmail}</p>
              <p className="text-xs text-gray-500">{getRoleLabel(userRole)}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="pl-72">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-8">
          <h1 className="text-xl font-semibold text-gray-900">
            {navigation.find(item => pathname.startsWith(item.href))?.name || 'Admin Panel'}
          </h1>
          <Link href="/" className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50">
            View website
          </Link>
        </header>

        {/* Page Content */}
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
