'use client';

import { useEffect, useState } from 'react';
import { fallbackLiveUpdates, type LiveUpdateItem, type LiveUpdateType } from '@/lib/landing-content';
import { supabase } from '@/lib/supabase/client';

type FormState = {
  type: LiveUpdateType;
  title: string;
  description: string;
  city: string;
  actorName: string;
  organisationName: string;
  imageUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  isPinned: boolean;
  occurredAt: string;
};

const emptyForm: FormState = {
  type: 'rescue',
  title: '',
  description: '',
  city: 'Mumbai',
  actorName: '',
  organisationName: '',
  imageUrl: '',
  status: 'approved',
  isPinned: false,
  occurredAt: new Date().toISOString().slice(0, 16),
};

function toUpdate(item: Record<string, unknown>): LiveUpdateItem {
  return {
    id: String(item.id),
    type: String(item.type || 'admin') as LiveUpdateType,
    title: String(item.title || ''),
    description: String(item.description || ''),
    city: String(item.city || ''),
    actorName: item.actor_name ? String(item.actor_name) : null,
    organisationName: item.organisation_name ? String(item.organisation_name) : null,
    imageUrl: item.image_url ? String(item.image_url) : null,
    status: String(item.status || 'approved') as LiveUpdateItem['status'],
    isPinned: Boolean(item.is_pinned),
    occurredAt: String(item.occurred_at || new Date().toISOString()),
  };
}

export default function AdminLiveUpdatesPage() {
  const [updates, setUpdates] = useState<LiveUpdateItem[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadUpdates() {
    setLoading(true);
    setError(null);

    const { data, error: loadError } = await supabase
      .from('live_updates')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('occurred_at', { ascending: false });

    if (loadError) {
      setUpdates(fallbackLiveUpdates);
      setError('Live updates could not be loaded. Please retry, and contact the site admin if this continues.');
    } else {
      setUpdates((data || []).map(toUpdate));
    }

    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUpdates();
  }, []);

  function editUpdate(item: LiveUpdateItem) {
    setEditingId(item.id);
    setForm({
      type: item.type,
      title: item.title,
      description: item.description,
      city: item.city,
      actorName: item.actorName || '',
      organisationName: item.organisationName || '',
      imageUrl: item.imageUrl || '',
      status: item.status,
      isPinned: item.isPinned,
      occurredAt: new Date(item.occurredAt).toISOString().slice(0, 16),
    });
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm({ ...emptyForm, occurredAt: new Date().toISOString().slice(0, 16) });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      type: form.type,
      title: form.title,
      description: form.description,
      city: form.city,
      actor_name: form.actorName || null,
      organisation_name: form.organisationName || null,
      image_url: form.imageUrl || null,
      status: form.status,
      is_pinned: form.isPinned,
      occurred_at: new Date(form.occurredAt).toISOString(),
    };

    const result = editingId
      ? await supabase.from('live_updates').update(payload).eq('id', editingId)
      : await supabase.from('live_updates').insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(editingId ? 'Live update saved.' : 'Live update added.');
    setSaving(false);
    resetForm();
    loadUpdates();
  }

  async function deleteUpdate(id: string) {
    if (!confirm('Delete this live update?')) return;
    const { error: deleteError } = await supabase.from('live_updates').delete().eq('id', id);
    if (deleteError) setError(deleteError.message);
    else loadUpdates();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Live Rescue Updates</h2>
        <p className="mt-1 text-gray-600">Add recent rescues, reviews, volunteer activity, and admin-pinned stories for the landing page.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">{editingId ? 'Edit update' : 'Add update'}</h3>
          {error && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          {message && <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{message}</div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Type</label>
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as LiveUpdateType })} className="w-full rounded-lg border px-4 py-3">
                  {(['rescue', 'review', 'event', 'volunteer', 'ngo', 'emergency', 'admin'] as LiveUpdateType[]).map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Status</label>
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as FormState['status'] })} className="w-full rounded-lg border px-4 py-3">
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Title</label>
              <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Story / update</label>
              <textarea required rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">City / area</label>
                <input required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Occurred at</label>
                <input required type="datetime-local" value={form.occurredAt} onChange={(event) => setForm({ ...form, occurredAt: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Person / source</label>
                <input value={form.actorName} onChange={(event) => setForm({ ...form, actorName: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Organisation / helper</label>
                <input value={form.organisationName} onChange={(event) => setForm({ ...form, organisationName: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Image URL optional</label>
              <input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <label className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold text-gray-700">
              <input type="checkbox" checked={form.isPinned} onChange={(event) => setForm({ ...form, isPinned: event.target.checked })} />
              Pin this update first
            </label>
            <div className="flex gap-3">
              <button disabled={saving} className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Update' : 'Add update'}
              </button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-5 py-3 font-bold text-gray-700 hover:bg-gray-50">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">Recent updates</h3>
          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : updates.map((item) => (
              <article key={item.id} className="rounded-xl border bg-gray-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-bold uppercase text-green-800">{item.type}</span>
                      <span className="rounded-full bg-gray-200 px-2 py-1 text-xs font-bold text-gray-700">{item.status}</span>
                      {item.isPinned && <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-bold text-yellow-800">Pinned</span>}
                    </div>
                    <h4 className="mt-2 font-bold text-gray-950">{item.title}</h4>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-600">{item.description}</p>
                    <p className="mt-2 text-xs font-semibold text-gray-500">{item.city} - {new Date(item.occurredAt).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => editUpdate(item)} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">Edit</button>
                    {!item.id.startsWith('fallback-') && <button onClick={() => deleteUpdate(item.id)} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-100">Delete</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
