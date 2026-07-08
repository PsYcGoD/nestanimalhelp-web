'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/supabase/auth';

const settingLabels = ['Email updates', 'WhatsApp follow-ups', 'Event reminders', 'Volunteer request updates'];

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, boolean>>(() => Object.fromEntries(settingLabels.map((label) => [label, true])));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSettings() {
      const user = await getCurrentUser();
      const savedPreferences = user?.user_metadata?.notification_preferences;
      if (savedPreferences && typeof savedPreferences === 'object') {
        setSettings((current) => ({ ...current, ...savedPreferences }));
      }
    }

    loadSettings();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <section className="rounded-2xl border bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-black text-slate-950">Settings</h1>
          <p className="mt-2 text-slate-600">Choose how NEST should contact you and what request updates you want.</p>

          {saved && <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-bold text-green-900">Settings saved.</div>}
          {error && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-900">{error}</div>}

          <form
            className="mt-8 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setSaved(false);
              setError(null);

              const { error: updateError } = await supabase.auth.updateUser({
                data: {
                  notification_preferences: settings,
                },
              });

              if (updateError) {
                setError(updateError.message);
                return;
              }

              setSaved(true);
            }}
          >
            {settingLabels.map((label) => (
              <label key={label} className="flex items-center justify-between rounded-xl border p-4">
                <span className="font-bold text-slate-800">{label}</span>
                <input
                  type="checkbox"
                  checked={settings[label]}
                  onChange={(event) => setSettings({ ...settings, [label]: event.target.checked })}
                  className="h-5 w-5 rounded text-green-700"
                />
              </label>
            ))}
            <button type="submit" className="w-full rounded-xl bg-slate-950 px-4 py-3 font-black text-white hover:bg-slate-800">
              Save settings
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
