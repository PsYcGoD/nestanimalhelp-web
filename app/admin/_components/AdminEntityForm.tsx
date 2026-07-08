'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';

type EntityType = 'organizations' | 'events' | 'guides' | 'helplines';

type Field = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select' | 'datetime-local' | 'checkbox' | 'number';
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
};

const configs: Record<EntityType, {
  title: string;
  table: string;
  listPath: string;
  fields: Field[];
  defaults: Record<string, string | boolean | number>;
  normalize(values: Record<string, string | boolean | number>): Record<string, unknown>;
}> = {
  organizations: {
    title: 'Organization',
    table: 'organisations',
    listPath: '/admin/organizations',
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'type', label: 'Type', type: 'select', required: true, options: [
        { value: 'hospital', label: 'Hospital' },
        { value: 'clinic', label: 'Clinic' },
        { value: 'ngo', label: 'NGO' },
        { value: 'shelter', label: 'Shelter' },
        { value: 'rescue', label: 'Rescue' },
      ] },
      { name: 'state', label: 'State', required: true },
      { name: 'city', label: 'City', required: true },
      { name: 'address', label: 'Address', type: 'textarea', required: true },
      { name: 'phone_primary', label: 'Primary Phone', type: 'tel', required: true },
      { name: 'phone_secondary', label: 'Secondary Phone', type: 'tel' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'website', label: 'Website', type: 'url' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'is_24x7', label: '24/7 emergency service', type: 'checkbox' },
      { name: 'is_verified', label: 'Verified listing', type: 'checkbox' },
    ],
    defaults: {
      name: '',
      type: 'ngo',
      state: 'Maharashtra',
      city: 'Mumbai',
      address: '',
      phone_primary: '',
      phone_secondary: '',
      email: '',
      website: '',
      description: '',
      is_24x7: false,
      is_verified: false,
    },
    normalize(values) {
      return {
        ...values,
        country_code: 'IN',
        location: 'POINT(72.8777 19.0760)',
        animal_types: ['dog', 'cat'],
        services: [],
        verified_at: values.is_verified ? new Date().toISOString() : null,
        last_verified_date: values.is_verified ? new Date().toISOString().slice(0, 10) : null,
      };
    },
  },
  events: {
    title: 'Event',
    table: 'events',
    listPath: '/admin/events',
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'category', label: 'Category', type: 'select', required: true, options: [
        { value: 'adoption_drive', label: 'Adoption Drive' },
        { value: 'awareness', label: 'Awareness' },
        { value: 'fundraiser', label: 'Fundraiser' },
        { value: 'training', label: 'Training' },
        { value: 'rescue_operation', label: 'Rescue Operation' },
        { value: 'medical_camp', label: 'Medical Camp' },
        { value: 'community_meetup', label: 'Community Meetup' },
        { value: 'other', label: 'Other' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'organizer_name', label: 'Organizer Name', required: true },
      { name: 'organizer_contact', label: 'Organizer Contact', required: true },
      { name: 'start_date', label: 'Start Date', type: 'datetime-local', required: true },
      { name: 'end_date', label: 'End Date', type: 'datetime-local', required: true },
      { name: 'location_type', label: 'Location Type', type: 'select', required: true, options: [
        { value: 'physical', label: 'Physical' },
        { value: 'online', label: 'Online' },
        { value: 'hybrid', label: 'Hybrid' },
      ] },
      { name: 'venue_name', label: 'Venue Name' },
      { name: 'venue_address', label: 'Venue Address', type: 'textarea' },
      { name: 'online_meeting_url', label: 'Online Meeting URL', type: 'url' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'draft', label: 'Draft' },
        { value: 'upcoming', label: 'Upcoming' },
        { value: 'ongoing', label: 'Ongoing' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ] },
      { name: 'is_featured', label: 'Featured event', type: 'checkbox' },
    ],
    defaults: {
      title: '',
      category: 'awareness',
      description: '',
      organizer_name: '',
      organizer_contact: '',
      start_date: '',
      end_date: '',
      location_type: 'physical',
      venue_name: '',
      venue_address: '',
      online_meeting_url: '',
      status: 'upcoming',
      is_featured: false,
    },
    normalize(values) {
      return {
        ...values,
        slug: slugify(String(values.title)),
      };
    },
  },
  guides: {
    title: 'Guide',
    table: 'guides',
    listPath: '/admin/guides',
    fields: [
      { name: 'title_en', label: 'English Title', required: true },
      { name: 'slug', label: 'Slug' },
      { name: 'category', label: 'Category', type: 'select', required: true, options: [
        { value: 'first_aid', label: 'First Aid' },
        { value: 'rescue', label: 'Rescue' },
        { value: 'transport', label: 'Transport' },
        { value: 'adoption', label: 'Adoption' },
        { value: 'legal', label: 'Legal' },
        { value: 'other', label: 'Other' },
      ] },
      { name: 'summary_en', label: 'Summary', type: 'textarea' },
      { name: 'content_html_en', label: 'Content', type: 'textarea', required: true },
      { name: 'title_hi', label: 'Hindi Title' },
      { name: 'is_published', label: 'Published', type: 'checkbox' },
      { name: 'display_order', label: 'Display Order', type: 'number' },
    ],
    defaults: {
      title_en: '',
      slug: '',
      category: 'first_aid',
      summary_en: '',
      content_html_en: '',
      title_hi: '',
      is_published: true,
      display_order: 0,
    },
    normalize(values) {
      return {
        ...values,
        slug: values.slug ? String(values.slug) : slugify(String(values.title_en)),
        icon_name: 'guide',
        display_order: Number(values.display_order) || 0,
      };
    },
  },
  helplines: {
    title: 'Helpline',
    table: 'helplines',
    listPath: '/admin/helplines',
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
      { name: 'type', label: 'Type', type: 'select', required: true, options: [
        { value: 'emergency', label: 'Emergency' },
        { value: 'general', label: 'General' },
        { value: 'wildlife', label: 'Wildlife' },
        { value: 'cruelty_report', label: 'Cruelty Report' },
      ] },
      { name: 'state', label: 'State' },
      { name: 'city', label: 'City' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'is_24x7', label: 'Available 24/7', type: 'checkbox' },
      { name: 'is_active', label: 'Active', type: 'checkbox' },
      { name: 'display_order', label: 'Display Order', type: 'number' },
    ],
    defaults: {
      name: '',
      phone: '',
      type: 'emergency',
      state: '',
      city: '',
      description: '',
      is_24x7: true,
      is_active: true,
      display_order: 0,
    },
    normalize(values) {
      return {
        ...values,
        country_code: 'IN',
        state: values.state || null,
        city: values.city || null,
        display_order: Number(values.display_order) || 0,
      };
    },
  },
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `item-${Date.now()}`;
}

function toDateTimeLocal(value: unknown) {
  if (!value || typeof value !== 'string') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 16);
}

export default function AdminEntityForm({
  entity,
  mode,
}: {
  entity: EntityType;
  mode: 'create' | 'edit';
}) {
  const config = configs[entity];
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const missingEditId = mode === 'edit' && !id;
  const [values, setValues] = useState<Record<string, string | boolean | number>>(config.defaults);
  const [loading, setLoading] = useState(mode === 'edit' && !missingEditId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(
    missingEditId ? 'Missing record id. Open this page from the admin list.' : null,
  );
  const [success, setSuccess] = useState<string | null>(null);

  const pageTitle = useMemo(
    () => `${mode === 'create' ? 'Create' : 'Edit'} ${config.title}`,
    [config.title, mode],
  );

  useEffect(() => {
    if (mode !== 'edit') return;
    if (!id) return;

    async function loadRecord() {
      setLoading(true);
      const { data, error: loadError } = await supabase
        .from(config.table)
        .select('*')
        .eq('id', id)
        .single();

      if (loadError || !data) {
        setError(loadError?.message || 'Record not found.');
      } else {
        const nextValues = { ...config.defaults };
        config.fields.forEach((field) => {
          const rawValue = (data as Record<string, unknown>)[field.name];
          if (field.type === 'datetime-local') {
            nextValues[field.name] = toDateTimeLocal(rawValue);
          } else if (typeof rawValue === 'boolean' || typeof rawValue === 'number' || typeof rawValue === 'string') {
            nextValues[field.name] = rawValue;
          } else if (rawValue === null || rawValue === undefined) {
            nextValues[field.name] = field.type === 'checkbox' ? false : '';
          }
        });
        setValues(nextValues);
      }

      setLoading(false);
    }

    loadRecord();
  }, [config, id, mode]);

  function updateField(name: string, value: string | boolean | number) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload = config.normalize(values);
    const result = mode === 'create'
      ? await supabase.from(config.table).insert(payload).select('id').single()
      : await supabase.from(config.table).update(payload).eq('id', id);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(`${config.title} ${mode === 'create' ? 'created' : 'updated'} successfully.`);
    setSaving(false);

    if (mode === 'create') {
      setTimeout(() => router.push(config.listPath), 800);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{pageTitle}</h2>
          <p className="text-gray-600 mt-1">Keep emergency data accurate and verifiable.</p>
        </div>
        <Link href={config.listPath} className="px-4 py-2 rounded-lg border bg-white text-gray-700 hover:bg-gray-50">
          Back to list
        </Link>
      </div>

      <div className="bg-white rounded-lg border p-6">
        {loading ? (
          <p className="text-gray-600">Loading record...</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
            {success && <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">{success}</div>}

            <div className="grid md:grid-cols-2 gap-5">
              {config.fields.map((field) => (
                <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                  {field.type === 'checkbox' ? (
                    <label className="flex items-center gap-3 rounded-lg border p-4 text-sm font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={Boolean(values[field.name])}
                        onChange={(event) => updateField(field.name, event.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      {field.label}
                    </label>
                  ) : (
                    <>
                      <label htmlFor={field.name} className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          id={field.name}
                          required={field.required}
                          value={String(values[field.name] ?? '')}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          rows={5}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        />
                      ) : field.type === 'select' ? (
                        <select
                          id={field.name}
                          required={field.required}
                          value={String(values[field.name] ?? '')}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        >
                          {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={field.name}
                          type={field.type || 'text'}
                          required={field.required}
                          value={String(values[field.name] ?? '')}
                          onChange={(event) => updateField(field.name, field.type === 'number' ? Number(event.target.value) : event.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                        />
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-3 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
