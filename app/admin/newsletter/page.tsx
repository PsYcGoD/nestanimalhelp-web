'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/supabase/auth';

type BroadcastType = 'event' | 'helper_needed' | 'volunteer_needed' | 'rescue_update' | 'general';

type Broadcast = {
  id: string;
  type: BroadcastType;
  subject: string;
  message: string;
  city: string | null;
  status: string;
  recipients_count: number;
  created_at: string;
};

const broadcastTypes: Array<{ value: BroadcastType; label: string }> = [
  { value: 'event', label: 'Event announcement' },
  { value: 'helper_needed', label: 'Helper needed' },
  { value: 'volunteer_needed', label: 'Volunteer needed' },
  { value: 'rescue_update', label: 'Rescue update' },
  { value: 'general', label: 'General update' },
];

export default function AdminNewsletterPage() {
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [form, setForm] = useState({
    type: 'event' as BroadcastType,
    subject: '',
    city: '',
    message: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadNewsletterData() {
    setLoading(true);
    setError(null);

    const [subs, queued] = await Promise.all([
      supabase
        .from('newsletter_subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('is_subscribed', true),
      supabase
        .from('newsletter_broadcasts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10),
    ]);

    if (subs.error) setError(subs.error.message);
    else setSubscriberCount(subs.count || 0);

    if (queued.error) setError(queued.error.message);
    else setBroadcasts((queued.data || []) as Broadcast[]);

    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadNewsletterData();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const user = await getCurrentUser();
    if (!user) {
      setError('Please login again before sending a newsletter update.');
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase.from('newsletter_broadcasts').insert({
      type: form.type,
      subject: form.subject,
      city: form.city || null,
      message: form.message,
      target_audience: 'all_subscribers',
      status: 'queued',
      recipients_count: subscriberCount,
      created_by: user.id,
    });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    setMessage(`Newsletter queued for ${subscriberCount} opted-in email${subscriberCount === 1 ? '' : 's'}.`);
    setForm({ type: 'event', subject: '', city: '', message: '' });
    setSaving(false);
    loadNewsletterData();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Newsletter Broadcasts</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
          Queue emails for opted-in users about events, helper needs, volunteer calls, and rescue updates.
        </p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800">{error}</div>}
      {message && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-bold text-green-800">{message}</div>}

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Audience</p>
          <p className="mt-2 text-4xl font-black text-gray-950">{loading ? '...' : subscriberCount}</p>
          <p className="mt-1 text-sm leading-6 text-gray-600">People who said yes to newsletter updates.</p>
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            This queues the broadcast in Supabase. Email delivery needs a mail provider worker/API key before messages can be physically sent.
          </p>
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">Create broadcast</h3>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Type</label>
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as BroadcastType })} className="w-full rounded-lg border px-4 py-3">
                  {broadcastTypes.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">City or area</label>
                <input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="w-full rounded-lg border px-4 py-3" placeholder="Mumbai, Pune, Goa..." />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Subject</label>
              <input required value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Message</label>
              <textarea required rows={7} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="w-full rounded-lg border px-4 py-3 leading-6" />
            </div>
            <button disabled={saving} className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-50">
              {saving ? 'Queueing...' : 'Queue newsletter'}
            </button>
          </form>
        </section>
      </div>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900">Recent broadcasts</h3>
        <div className="mt-5 space-y-3">
          {broadcasts.length === 0 ? (
            <p className="text-sm text-gray-500">No newsletter broadcasts yet.</p>
          ) : broadcasts.map((item) => (
            <article key={item.id} className="rounded-xl border bg-gray-50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-green-700">{item.type.replace(/_/g, ' ')} {item.city ? `- ${item.city}` : ''}</p>
                  <h4 className="mt-1 font-bold text-gray-950">{item.subject}</h4>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-gray-600">{item.message}</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                  {item.status} / {item.recipients_count}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
