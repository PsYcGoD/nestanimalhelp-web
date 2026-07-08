'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getOrganisationById, formatLastVerified, getTrustProfile } from '@/lib/supabase/queries';

type OrganisationDetail = {
  id: string;
  name: string;
  type: string;
  description: string | null;
  address: string | null;
  city?: string | null;
  state?: string | null;
  phone_primary?: string | null;
  phone_secondary?: string | null;
  email?: string | null;
  website?: string | null;
  is_24x7?: boolean;
  is_24_7?: boolean;
  is_emergency?: boolean;
  is_verified?: boolean;
  verification_status?: string;
  last_verified_date?: string | null;
  last_verified_at?: string | null;
  contacts?: Array<{
    label?: string;
    type?: string;
    contact_type?: string;
    value?: string;
    phone?: string;
    email?: string;
    website?: string;
  }>;
  trust_score?: number;
  confidence_score?: number;
  trust_label?: string;
  trust_summary?: {
    confidence_score: number;
    trust_label: string;
    total_ratings: number;
    average_rating: number | null;
    phone_checks: number;
    phone_working_count: number;
    phone_not_working_count: number;
    total_reviews: number;
    open_reports: number;
  } | null;
};

function DirectoryDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [organisation, setOrganisation] = useState<OrganisationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrganisation() {
      if (!id) {
        setError('Missing listing id.');
        setLoading(false);
        return;
      }

      const { data, error: loadError } = await getOrganisationById(id);
      if (loadError || !data) {
        setError(loadError?.message || 'Listing not found.');
      } else {
        setOrganisation(data as OrganisationDetail);
      }
      setLoading(false);
    }

    loadOrganisation();
  }, [id]);

  return (
    <div className="min-h-screen bg-green-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href="/find-help" className="text-green-700 hover:underline">Back to search</Link>

        <div className="mt-6 bg-white rounded-xl border shadow-sm p-8">
          {loading ? (
            <p className="text-gray-600">Loading listing...</p>
          ) : error ? (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-3">Listing unavailable</h1>
              <p className="text-gray-600">{error}</p>
            </div>
          ) : organisation ? (
            <div className="space-y-6">
              {(() => {
                const trust = getTrustProfile({
                  ...organisation,
                  ...(organisation.trust_summary || {}),
                });
                const trustClasses: Record<string, string> = {
                  green: 'bg-green-100 text-green-800',
                  blue: 'bg-blue-100 text-blue-800',
                  gray: 'bg-gray-100 text-gray-800',
                  yellow: 'bg-yellow-100 text-yellow-800',
                  red: 'bg-red-100 text-red-800',
                };

                return (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-bold ${trustClasses[trust.tone] || trustClasses.gray}`}>
                        {trust.label}
                      </span>
                      <span className="text-lg font-black text-gray-950">{trust.score}/100</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-gray-600">{trust.detail}</p>
                  </div>
                );
              })()}

              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                    {organisation.verification_status?.replace(/_/g, ' ') || organisation.type}
                  </span>
                  {(organisation.is_24x7 || organisation.is_24_7) && (
                    <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-800">24/7 emergency</span>
                  )}
                  {(organisation.is_verified || organisation.is_emergency) && (
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">Verified</span>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-gray-900">{organisation.name}</h1>
                <p className="mt-3 text-gray-600">{organisation.description || 'Verified animal-help listing.'}</p>
              </div>

              <div className="rounded-lg bg-gray-50 p-5">
                <h2 className="font-semibold text-gray-900 mb-2">Location</h2>
                <p className="text-gray-700">{organisation.address}</p>
                <p className="text-gray-600">{[organisation.city, organisation.state].filter(Boolean).join(', ')}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  organisation.phone_primary,
                  organisation.phone_secondary,
                  ...(organisation.contacts || [])
                    .filter((contact) => (contact.contact_type || contact.type) === 'phone')
                    .map((contact) => contact.value || contact.phone),
                ].filter(Boolean).map((phone, index) => (
                  <a key={`${phone}-${index}`} href={`tel:${phone}`} className="rounded-lg bg-green-600 px-4 py-3 text-center font-semibold text-white hover:bg-green-700">
                    Call {phone}
                  </a>
                ))}
                {[
                  organisation.email,
                  ...(organisation.contacts || [])
                    .filter((contact) => (contact.contact_type || contact.type) === 'email')
                    .map((contact) => contact.value || contact.email),
                ].filter(Boolean).map((email, index) => (
                  <a key={`${email}-${index}`} href={`mailto:${email}`} className="rounded-lg bg-blue-100 px-4 py-3 text-center font-semibold text-blue-800 hover:bg-blue-200">
                    Email
                  </a>
                ))}
                {[
                  organisation.website,
                  ...(organisation.contacts || [])
                    .filter((contact) => (contact.contact_type || contact.type) === 'website')
                    .map((contact) => contact.value || contact.website),
                ].filter(Boolean).map((website, index) => (
                  <a key={`${website}-${index}`} href={website as string} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-gray-900 px-4 py-3 text-center font-semibold text-white hover:bg-gray-800">
                    Website
                  </a>
                ))}
              </div>

              <p className="text-sm text-gray-500">
                {formatLastVerified(organisation.last_verified_at || organisation.last_verified_date || null)}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function DirectoryDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-green-50 p-8 text-gray-600">Loading listing...</div>}>
      <DirectoryDetailContent />
    </Suspense>
  );
}
