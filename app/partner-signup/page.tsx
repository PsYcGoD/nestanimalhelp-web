'use client';

import { useState } from 'react';
import Link from 'next/link';
import { submitPortalRequest } from '@/lib/request-submissions';

export default function PartnerSignupPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    organisationName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: '',
    services: '',
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await submitPortalRequest({
      fullName: form.contactPerson,
      email: form.email,
      phone: form.phone,
      organization: form.organisationName,
      requestedRole: 'ngo',
      reason: `NGO/partner verification request in ${form.city}.`,
      experience: form.services,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-green-50">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/" className="text-green-800 hover:underline">Back to home</Link>
        <section className="mt-6 rounded-lg border bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-950">Partner or NGO Signup</h1>
          <p className="mt-3 leading-7 text-gray-700">
            Hospitals, clinics, NGOs, shelters, ambulance teams, and rescue groups can request verification and listing access.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-lg border border-green-200 bg-green-50 p-5 text-green-950">
              Request submitted to the admin inbox for approval.
            </div>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">
                  {error}
                </div>
              )}
              <FormInput label="Organisation name" value={form.organisationName} onChange={(value) => setForm({ ...form, organisationName: value })} />
              <FormInput label="Contact person" value={form.contactPerson} onChange={(value) => setForm({ ...form, contactPerson: value })} />
              <FormInput label="Phone or WhatsApp" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              <FormInput label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
              <FormInput label="City" value={form.city} onChange={(value) => setForm({ ...form, city: value })} />
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Services offered</label>
                <textarea required rows={4} value={form.services} onChange={(event) => setForm({ ...form, services: event.target.value })} className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <button disabled={loading} type="submit" className="w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit verification interest'}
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
      <label className="mb-2 block text-sm font-medium text-gray-700">{label}</label>
      <input required type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" />
    </div>
  );
}
