import { supabase } from './client';
import type { User } from '@supabase/supabase-js';

export type UserRole =
  | 'super_admin'
  | 'moderator'
  | 'content_editor'
  | 'organiser'
  | 'organizer'
  | 'ngo'
  | 'helper'
  | 'volunteer'
  | 'user';

export interface AdminUser {
  id: string;
  email: string;
  role: UserRole;
  full_name: string | null;
  created_at: string;
}

const BUILT_IN_SUPER_ADMIN_EMAILS = ['valan.dj@gmail.com'];

export const portalRoles: UserRole[] = [
  'super_admin',
  'moderator',
  'content_editor',
  'organiser',
  'organizer',
  'ngo',
  'helper',
  'volunteer',
];

export function getRoleLabel(role: UserRole | null | undefined) {
  if (!role) return 'User';

  const labels: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    moderator: 'Moderator',
    content_editor: 'Content Editor',
    organiser: 'Organiser',
    organizer: 'Organiser',
    ngo: 'NGO',
    helper: 'Helper',
    volunteer: 'Volunteer',
    user: 'User',
  };

  return labels[role] || 'User';
}

/**
 * Sign up with email and password
 */
export async function signUp(
  email: string,
  password: string,
  fullName?: string,
  options?: { acceptedUserAgreement?: boolean; newsletterOptIn?: boolean },
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        accepted_user_agreement: Boolean(options?.acceptedUserAgreement),
        accepted_user_agreement_at: options?.acceptedUserAgreement ? new Date().toISOString() : null,
        newsletter_opt_in: Boolean(options?.newsletterOptIn),
      },
    },
  });

  if (error) return { user: null, error };

  if (options?.newsletterOptIn) {
    await supabase.from('newsletter_subscriptions').upsert(
      {
        email,
        full_name: fullName || null,
        user_id: data.user?.id || null,
        consent_source: 'signup',
        is_subscribed: true,
        subscribed_at: new Date().toISOString(),
        unsubscribed_at: null,
      },
      { onConflict: 'email' },
    );
  }

  return { user: data.user, error: null };
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { user: null, session: null, error };
  return { user: data.user, session: data.session, error: null };
}

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) return { error };
  return { error: null };
}

/**
 * Sign out current user
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/**
 * Get current user session
 */
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Get admin user details with role
 */
export async function getAdminUser(userId: string): Promise<AdminUser | null> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email?.toLowerCase();

  if (!error && data) {
    const adminUser = data as AdminUser;

    if (BUILT_IN_SUPER_ADMIN_EMAILS.includes((adminUser.email || email || '').toLowerCase())) {
      return { ...adminUser, role: 'super_admin' };
    }

    return adminUser;
  }

  if (
    user?.id === userId &&
    email &&
    BUILT_IN_SUPER_ADMIN_EMAILS.includes(email)
  ) {
    return {
      id: user.id,
      email: user.email || email,
      role: 'super_admin',
      full_name: user.user_metadata?.full_name || user.user_metadata?.name || null,
      created_at: user.created_at || new Date().toISOString(),
    };
  }

  return null;
}

/**
 * Check if user has admin role
 */
export async function isAdmin(userId: string): Promise<boolean> {
  const adminUser = await getAdminUser(userId);
  return adminUser?.role === 'super_admin';
}

export async function hasPortalAccess(userId: string): Promise<boolean> {
  const adminUser = await getAdminUser(userId);
  return Boolean(adminUser && portalRoles.includes(adminUser.role));
}

/**
 * Check if user has specific role
 */
export async function hasRole(userId: string, role: UserRole): Promise<boolean> {
  const adminUser = await getAdminUser(userId);
  if (!adminUser) return false;

  // Super admin has all permissions
  if (adminUser.role === 'super_admin') return true;

  return adminUser.role === role;
}

/**
 * Request password reset email
 */
export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });

  return { error };
}

/**
 * Update user password
 */
export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  return { error };
}
