'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

interface Guide {
  id: string;
  slug: string;
  category: string;
  icon_name: string;
  is_published: boolean;
  view_count: number;
  created_at: string;
  translations: Array<{
    language_code: string;
    title: string;
  }>;
}

export default function GuidesPage() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  useEffect(() => {
    loadGuides();
  }, [filter]);

  async function loadGuides() {
    setLoading(true);
    let query = supabase
      .from('guides')
      .select(`
        *,
        translations:guide_translations(language_code, title)
      `)
      .order('display_order');

    if (filter === 'published') {
      query = query.eq('is_published', true);
    } else if (filter === 'draft') {
      query = query.eq('is_published', false);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading guides:', error);
    } else {
      setGuides(data || []);
    }
    setLoading(false);
  }

  async function togglePublished(id: string, current: boolean) {
    const { error } = await supabase
      .from('guides')
      .update({ is_published: !current })
      .eq('id', id);

    if (!error) loadGuides();
  }

  async function deleteGuide(id: string) {
    if (!confirm('Are you sure? This will delete all translations.')) return;

    const { error } = await supabase
      .from('guides')
      .delete()
      .eq('id', id);

    if (!error) loadGuides();
  }

  const getGuideTitle = (guide: Guide) => {
    const enTranslation = guide.translations?.find(t => t.language_code === 'en');
    return enTranslation?.title || guide.slug.replace(/-/g, ' ');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">First Aid Guides</h2>
          <p className="text-gray-600 mt-1">Manage step-by-step animal care guides</p>
        </div>
        <Link
          href="/admin/guides/create"
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          + Add Guide
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'published', 'draft'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize transition ${
              filter === f
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Guides Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : guides.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No guides found. <Link href="/admin/guides/create" className="text-green-600 hover:underline">Create your first guide</Link>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Translations</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {guides.map((guide) => (
                <tr key={guide.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{guide.icon_name || '📖'}</span>
                      <Link href={`/admin/guides/edit?id=${guide.id}`} className="font-medium text-green-600 hover:text-green-700">
                        {getGuideTitle(guide)}
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 capitalize">{guide.category.replace('_', ' ')}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {guide.translations?.length || 0} languages
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{guide.view_count}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        guide.is_published
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {guide.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    <Link href={`/admin/guides/edit?id=${guide.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
                      Edit
                    </Link>
                    <button
                      onClick={() => togglePublished(guide.id, guide.is_published)}
                      className="text-green-600 hover:text-green-700 font-medium"
                    >
                      {guide.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      onClick={() => deleteGuide(guide.id)}
                      className="text-red-600 hover:text-red-700 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
