'use client';

import { useState } from 'react';
import Link from 'next/link';
import { submitPortalRequest } from '@/lib/request-submissions';

export default function OrganiserSignupPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    organiserName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    eventDate: '',
    eventType: 'Adoption camp',
    details: '',
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await submitPortalRequest({
      fullName: form.contactPerson,
      email: form.email,
      phone: form.phone,
      organization: form.organiserName,
      requestedRole: 'organiser',
      reason: `Organiser request for ${form.eventType} in ${form.city} on ${form.eventDate}.`,
      experience: form.details,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-amber-50">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/" className="text-sm font-bold text-amber-800 hover:underline">Back to home</Link>
        <section className="rounded-2xl border bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-black text-slate-950">Organiser request</h1>
          <p className="mt-3 leading-7 text-slate-700">
            Use this form for adoption camps, vaccination drives, first-aid workshops, rescue coordination rooms, or shelter support drives.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5 font-bold text-amber-950">
              Organiser request submitted to the admin inbox for approval.
            </div>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">
                  {error}
                </div>
              )}
              <FormInput label="Organiser name" value={form.organiserName} onChange={(value) => setForm({ ...form, organiserName: value })} />
              <FormInput label="Contact person" value={form.contactPerson} onChange={(value) => setForm({ ...form, contactPerson: value })} />
              <FormInput label="Phone or WhatsApp" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              <FormInput label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
              <FormInput label="City" value={form.city} onChange={(value) => setForm({ ...form, city: value })} />
              <FormInput label="Proposed event date" type="date" value={form.eventDate} onChange={(value) => setForm({ ...form, eventDate: value })} />
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">Event type</label>
                <select required value={form.eventType} onChange={(event) => setForm({ ...form, eventType: event.target.value })} className="w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Adoption camp</option>
                  <option>Vaccination drive</option>
                  <option>Volunteer training</option>
                  <option>Shelter support drive</option>
                  <option>Emergency coordination</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">Event details</label>
                <textarea required rows={5} value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} className="w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              <button disabled={loading} type="submit" className="w-full rounded-xl bg-amber-600 px-4 py-3 font-black text-white hover:bg-amber-700 disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit organiser request'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

function FormInput({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">{label}</label>
      <input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
    </div>
  );
}
