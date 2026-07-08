'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState('Completing sign in...');

  useEffect(() => {
    async function finishAuth() {
      const { data, error } = await supabase.auth.getSession();
      if (error || !data.session) {
        setMessage(error?.message || 'Sign in could not be completed. Please try again.');
        return;
      }

      const signupConsent = window.localStorage.getItem('nest:signupConsent');
      if (signupConsent) {
        try {
          const consent = JSON.parse(signupConsent) as { acceptedUserAgreement?: boolean; newsletterOptIn?: boolean };
          if (consent.acceptedUserAgreement) {
            await supabase.auth.updateUser({
              data: {
                accepted_user_agreement: true,
                accepted_user_agreement_at: new Date().toISOString(),
                newsletter_opt_in: Boolean(consent.newsletterOptIn),
              },
            });
          }

          if (consent.newsletterOptIn && data.session.user.email) {
            await supabase.from('newsletter_subscriptions').upsert(
              {
                email: data.session.user.email,
                full_name: data.session.user.user_metadata?.full_name || data.session.user.user_metadata?.name || null,
                user_id: data.session.user.id,
                consent_source: 'google_signup',
                is_subscribed: true,
                subscribed_at: new Date().toISOString(),
                unsubscribed_at: null,
              },
              { onConflict: 'email' },
            );
          }
        } finally {
          window.localStorage.removeItem('nest:signupConsent');
        }
      }

      router.replace('/');
    }

    finishAuth();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center text-gray-700">
        {message}
      </div>
    </div>
  );
}
