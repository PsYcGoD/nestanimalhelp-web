'use client';

import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/supabase/auth';
import { supabase } from '@/lib/supabase/client';

export default function ProfilePage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const user = await getCurrentUser();
      setEmail(user?.email || '');
      setName(user?.user_metadata?.full_name || user?.user_metadata?.name || '');
      setPhone(user?.user_metadata?.phone || '');
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-green-50">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <section className="rounded-2xl border bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-black text-slate-950">Profile update</h1>
          <p className="mt-2 text-slate-600">Keep your public contact information ready for request approvals.</p>

          {saved && <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-900">Profile updated.</div>}
          {error && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-900">{error}</div>}

          <form
            className="mt-8 space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              setSaved(false);
              setError(null);

              const { error: updateError } = await supabase.auth.updateUser({
                data: {
                  full_name: name,
                  phone,
                },
              });

              if (updateError) {
                setError(updateError.message);
                return;
              }

              setSaved(true);
            }}
          >
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">Full name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">Email</label>
              <input value={email} disabled className="w-full rounded-xl border bg-slate-50 px-4 py-3 text-slate-500" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">Phone / WhatsApp</label>
              <input value={phone} onChange={(event) => setPhone(event.target.value)} className="w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-green-700 px-4 py-3 font-black text-white hover:bg-green-800">
              Save profile
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
