'use client';

import { supabase } from '@/lib/supabase/client';
import { getCurrentUser, type UserRole } from '@/lib/supabase/auth';

type SubmitPortalRequestInput = {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  requestedRole: Extract<UserRole, 'moderator' | 'content_editor' | 'organiser' | 'organizer' | 'ngo' | 'helper' | 'volunteer'>;
  reason: string;
  experience: string;
};

export async function submitPortalRequest(input: SubmitPortalRequestInput) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      message: 'Please login first, then submit this request again.',
    };
  }

  const { data: existing, error: existingError } = await supabase
    .from('admin_requests')
    .select('id,status')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existingError) {
    return { ok: false, message: existingError.message };
  }

  if (existing?.status === 'pending') {
    return { ok: false, message: 'You already have a pending request in the admin inbox.' };
  }

  if (existing?.status === 'approved') {
    return { ok: false, message: 'This account already has approved portal access.' };
  }

  const payload = {
    user_id: user.id,
    email: input.email || user.email || '',
    full_name: input.fullName,
    phone: input.phone,
    organization: input.organization,
    requested_role: input.requestedRole,
    reason: input.reason,
    experience: input.experience,
    status: 'pending',
  };

  const result = existing?.status === 'rejected'
    ? await supabase.from('admin_requests').update(payload).eq('id', existing.id)
    : await supabase.from('admin_requests').insert(payload);

  if (result.error) {
    return { ok: false, message: result.error.message };
  }

  return { ok: true, message: 'Request submitted to the admin inbox.' };
}
