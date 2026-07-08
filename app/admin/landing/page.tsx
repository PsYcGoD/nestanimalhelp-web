'use client';

import { useEffect, useState } from 'react';
import { fallbackLandingMedia, type LandingMediaItem } from '@/lib/landing-content';
import { supabase } from '@/lib/supabase/client';

type FormState = {
  title: string;
  caption: string;
  imageUrl: string;
  altText: string;
  mediaType: 'image' | 'video';
  sortOrder: number;
  isActive: boolean;
};

const emptyForm: FormState = {
  title: '',
  caption: '',
  imageUrl: '',
  altText: '',
  mediaType: 'image',
  sortOrder: 10,
  isActive: true,
};

function toRow(item: Record<string, unknown>, index: number): LandingMediaItem {
  return {
    id: String(item.id),
    src: String(item.image_url || ''),
    alt: String(item.alt_text || item.title || ''),
    title: String(item.title || ''),
    caption: String(item.caption || ''),
    mediaType: item.media_type === 'video' ? 'video' : 'image',
    sortOrder: Number(item.sort_order || index + 1),
    isActive: item.is_active !== false,
  };
}

export default function AdminLandingPage() {
  const [items, setItems] = useState<LandingMediaItem[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadItems() {
    setLoading(true);
    setError(null);

    const { data, error: loadError } = await supabase
      .from('landing_media')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (loadError) {
      setItems(fallbackLandingMedia);
      setError('Landing media could not be loaded. Please retry, and contact the site admin if this continues.');
    } else {
      setItems((data || []).map(toRow));
    }

    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadItems();
  }, []);

  function editItem(item: LandingMediaItem) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      caption: item.caption,
      imageUrl: item.src,
      altText: item.alt,
      mediaType: item.mediaType,
      sortOrder: item.sortOrder,
      isActive: item.isActive,
    });
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      title: form.title,
      caption: form.caption,
      image_url: form.imageUrl,
      alt_text: form.altText,
      media_type: form.mediaType,
      sort_order: Number(form.sortOrder) || 0,
      is_active: form.isActive,
    };

    const result = editingId
      ? await supabase.from('landing_media').update(payload).eq('id', editingId)
      : await supabase.from('landing_media').insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(editingId ? 'Landing image updated.' : 'Landing image added.');
    setSaving(false);
    resetForm();
    loadItems();
  }

  async function deleteItem(id: string) {
    if (!confirm('Delete this landing image?')) return;
    const { error: deleteError } = await supabase.from('landing_media').delete().eq('id', id);
    if (deleteError) setError(deleteError.message);
    else loadItems();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Landing Page Images</h2>
        <p className="mt-1 text-gray-600">Update the public hero image grid without editing code.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">{editingId ? 'Edit image' : 'Add image'}</h3>
          {error && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
          {message && <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{message}</div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Title</label>
              <input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Caption</label>
              <textarea required rows={3} value={form.caption} onChange={(event) => setForm({ ...form, caption: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Image URL</label>
              <input required type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} className="w-full rounded-lg border px-4 py-3" placeholder="/landing/rescue-clinic.png" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Alt text</label>
              <input required value={form.altText} onChange={(event) => setForm({ ...form, altText: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Sort order</label>
                <input type="number" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} className="w-full rounded-lg border px-4 py-3" />
              </div>
              <label className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold text-gray-700">
                <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />
                Active
              </label>
            </div>
            <div className="flex gap-3">
              <button disabled={saving} className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Update image' : 'Add image'}
              </button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border px-5 py-3 font-bold text-gray-700 hover:bg-gray-50">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">Current landing images</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : items.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-xl border bg-gray-50">
                <img src={item.src} alt={item.alt} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-gray-950">{item.title}</h4>
                      <p className="mt-1 line-clamp-2 text-sm text-gray-600">{item.caption}</p>
                    </div>
                    <span className="rounded-full bg-gray-200 px-2 py-1 text-xs font-bold">#{item.sortOrder}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button onClick={() => editItem(item)} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">Edit</button>
                    {!item.id.startsWith('fallback-') && <button onClick={() => deleteItem(item.id)} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-100">Delete</button>}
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
