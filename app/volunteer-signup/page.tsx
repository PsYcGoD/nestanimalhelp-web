'use client';

import { useState } from 'react';
import Link from 'next/link';
import { submitPortalRequest } from '@/lib/request-submissions';

export default function VolunteerSignupPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    city: '',
    availability: '',
    skills: '',
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await submitPortalRequest({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      organization: `Volunteer - ${form.city}`,
      requestedRole: 'volunteer',
      reason: `Volunteer signup from ${form.city}. Availability: ${form.availability}.`,
      experience: form.skills,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-blue-50">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Link href="/" className="text-green-800 hover:underline">Back to home</Link>
        <section className="mt-6 rounded-lg border bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-950">Volunteer Signup</h1>
          <p className="mt-3 leading-7 text-gray-700">
            Join city-level rescue support, listing verification, transport coordination, fostering, or helpline follow-up.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-5 text-blue-950">
              Volunteer request submitted to the admin inbox for approval.
            </div>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-800">
                  {error}
                </div>
              )}
              <FormInput label="Full name" value={form.fullName} onChange={(value) => setForm({ ...form, fullName: value })} />
              <FormInput label="Phone or WhatsApp" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              <FormInput label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
              <FormInput label="City" value={form.city} onChange={(value) => setForm({ ...form, city: value })} />
              <FormInput label="Availability" value={form.availability} onChange={(value) => setForm({ ...form, availability: value })} />
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Animal rescue experience or skills</label>
                <textarea required rows={4} value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} className="w-full rounded-lg border px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <button disabled={loading} type="submit" className="w-full rounded-lg bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50">
                {loading ? 'Submitting...' : 'Submit volunteer interest'}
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
