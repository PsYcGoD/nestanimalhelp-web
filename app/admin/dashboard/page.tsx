'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { getAdminUser, getCurrentUser, getRoleLabel, type UserRole } from '@/lib/supabase/auth';

interface Stats {
  totalOrganizations: number;
  pendingOrganizations: number;
  totalVolunteers: number;
  pendingVolunteers: number;
  totalEvents: number;
  upcomingEvents: number;
  liveUpdates: number;
  landingMedia: number;
  totalGuides: number;
  totalHelplines: number;
  pendingReports: number;
}

type RoleScopedItem = {
  title: string;
  value: number;
  badge: string | null;
  icon: string;
  href: string;
  color: string;
  roles: UserRole[];
};

function canSee(role: UserRole | null, roles: UserRole[]) {
  return role === 'super_admin' || Boolean(role && roles.includes(role));
}

function roles(...items: UserRole[]) {
  return items;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadStats() {
    try {
      const user = await getCurrentUser();
      if (user) {
        const portalUser = await getAdminUser(user.id);
        setUserRole(portalUser?.role || null);
      }

      const [orgs, pendingOrgs, vols, pendingVols, events, upcomingEvs, liveUpdates, landingMedia, guides, helplines, reports] = await Promise.all([
        supabase.from('organisations').select('id', { count: 'exact', head: true }),
        supabase.from('organisations').select('id', { count: 'exact', head: true }).eq('verification_status', 'pending'),
        supabase.from('volunteers').select('id', { count: 'exact', head: true }),
        supabase.from('volunteers').select('id', { count: 'exact', head: true }).eq('verification_status', 'pending'),
        supabase.from('events').select('id', { count: 'exact', head: true }),
        supabase.from('events').select('id', { count: 'exact', head: true }).eq('status', 'upcoming'),
        supabase.from('live_updates').select('id', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('landing_media').select('id', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('guides').select('id', { count: 'exact', head: true }),
        supabase.from('helplines').select('id', { count: 'exact', head: true }),
        supabase.from('listing_reports').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);

      setStats({
        totalOrganizations: orgs.count || 0,
        pendingOrganizations: pendingOrgs.count || 0,
        totalVolunteers: vols.count || 0,
        pendingVolunteers: pendingVols.count || 0,
        totalEvents: events.count || 0,
        upcomingEvents: upcomingEvs.count || 0,
        liveUpdates: liveUpdates.count || 0,
        landingMedia: landingMedia.count || 0,
        totalGuides: guides.count || 0,
        totalHelplines: helplines.count || 0,
        pendingReports: reports.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadStats();
  }, []);

  if (loading) {
    return <div className="py-12 text-center">Loading dashboard...</div>;
  }

  const statCards: RoleScopedItem[] = [
    {
      title: 'Organizations',
      value: stats?.totalOrganizations || 0,
      badge: stats?.pendingOrganizations ? `${stats.pendingOrganizations} pending` : null,
      icon: 'Orgs',
      href: '/admin/organizations',
      color: 'bg-blue-50 text-blue-700',
      roles: roles('super_admin', 'moderator', 'ngo'),
    },
    {
      title: 'Volunteers',
      value: stats?.totalVolunteers || 0,
      badge: stats?.pendingVolunteers ? `${stats.pendingVolunteers} pending` : null,
      icon: 'Team',
      href: '/admin/volunteers',
      color: 'bg-green-50 text-green-700',
      roles: roles('super_admin', 'moderator', 'helper', 'volunteer', 'ngo'),
    },
    {
      title: 'Events',
      value: stats?.totalEvents || 0,
      badge: stats?.upcomingEvents ? `${stats.upcomingEvents} upcoming` : null,
      icon: 'Events',
      href: '/admin/events',
      color: 'bg-purple-50 text-purple-700',
      roles: roles('super_admin', 'content_editor', 'organiser', 'organizer', 'ngo'),
    },
    {
      title: 'Live Updates',
      value: stats?.liveUpdates || 0,
      badge: 'landing feed',
      icon: 'Live',
      href: '/admin/live-updates',
      color: 'bg-emerald-50 text-emerald-700',
      roles: roles('super_admin', 'moderator', 'content_editor'),
    },
    {
      title: 'Landing Images',
      value: stats?.landingMedia || 0,
      badge: 'hero media',
      icon: 'Landing',
      href: '/admin/landing',
      color: 'bg-teal-50 text-teal-700',
      roles: roles('super_admin', 'content_editor'),
    },
    {
      title: 'Guides',
      value: stats?.totalGuides || 0,
      badge: null,
      icon: 'Guides',
      href: '/admin/guides',
      color: 'bg-yellow-50 text-yellow-700',
      roles: roles('super_admin', 'content_editor'),
    },
    {
      title: 'Helplines',
      value: stats?.totalHelplines || 0,
      badge: null,
      icon: 'Phones',
      href: '/admin/helplines',
      color: 'bg-red-50 text-red-700',
      roles: roles('super_admin', 'content_editor', 'moderator'),
    },
    {
      title: 'Reports',
      value: stats?.pendingReports || 0,
      badge: 'needs review',
      icon: 'Reports',
      href: '/admin/reports',
      color: 'bg-orange-50 text-orange-700',
      roles: roles('super_admin', 'moderator', 'helper', 'volunteer'),
    },
  ].filter((card) => canSee(userRole, card.roles));

  const quickActions = [
    {
      href: '/admin/organizations?filter=pending',
      label: 'Review Pending Organizations',
      className: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      roles: roles('super_admin', 'moderator'),
    },
    {
      href: '/admin/events/create',
      label: 'Create New Event',
      className: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
      roles: roles('super_admin', 'content_editor', 'organiser', 'organizer', 'ngo'),
    },
    {
      href: '/admin/newsletter',
      label: 'Send Event / Helper Update',
      className: 'bg-green-50 text-green-700 hover:bg-green-100',
      roles: roles('super_admin', 'moderator', 'content_editor', 'organiser', 'organizer', 'ngo'),
    },
    {
      href: '/admin/live-updates',
      label: 'Add Recent Rescue Update',
      className: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
      roles: roles('super_admin', 'moderator', 'content_editor'),
    },
    {
      href: '/admin/landing',
      label: 'Update Landing Images',
      className: 'bg-teal-50 text-teal-700 hover:bg-teal-100',
      roles: roles('super_admin', 'content_editor'),
    },
    {
      href: '/admin/guides/create',
      label: 'Add New Guide',
      className: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100',
      roles: roles('super_admin', 'content_editor'),
    },
    {
      href: '/admin/reports',
      label: 'Review Reports',
      className: 'bg-red-50 text-red-700 hover:bg-red-100',
      roles: roles('super_admin', 'moderator', 'helper', 'volunteer'),
    },
  ].filter((action) => canSee(userRole, action.roles));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-2 text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600">Welcome to NEST Animal Help {getRoleLabel(userRole)} Portal</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className={`flex h-12 w-16 items-center justify-center rounded-lg text-xs font-black uppercase ${card.color}`}>
                {card.icon}
              </div>
              {card.badge && (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                  {card.badge}
                </span>
              )}
            </div>
            <h3 className="mb-1 text-sm font-medium text-gray-600">{card.title}</h3>
            <p className="text-3xl font-bold text-gray-900">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h3>
        {quickActions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`rounded-lg px-4 py-3 text-center font-medium transition ${action.className}`}
              >
                {action.label}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No quick actions are assigned to this role yet.</p>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Role Scope</h3>
        <p className="text-sm leading-6 text-gray-600">
          Super Admin has full access. Organisers and NGOs can work on their own events and organisation activity.
          Helpers and volunteers are limited to team and report workflows.
        </p>
      </div>
    </div>
  );
}
