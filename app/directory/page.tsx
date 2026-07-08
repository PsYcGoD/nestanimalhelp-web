'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  getDirectoryOrganisations,
  formatLastVerified,
  type DirectoryOrganisation,
} from '@/lib/supabase/queries';

export default function DirectoryPage() {
  const [organisations, setOrganisations] = useState<DirectoryOrganisation[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDirectory() {
      setLoading(true);
      const result = await getDirectoryOrganisations();
      if (!active) return;

      setOrganisations(result.data);
      setTotalCount(result.count);
      setError(result.error ? 'Showing saved emergency listings while the live directory reconnects.' : null);
      setLoading(false);
    }

    loadDirectory();

    return () => {
      active = false;
    };
  }, []);

  const cities = useMemo(() => {
    return Array.from(
      new Set(
        organisations
          .map((org) => org.service_area_text)
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort((a, b) => a.localeCompare(b));
  }, [organisations]);

  const filteredOrganisations = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return organisations.filter((org) => {
      const cityMatches = !cityFilter || org.service_area_text === cityFilter;
      const queryMatches = !needle || [
        org.name,
        org.type,
        org.description || '',
        org.address || '',
        org.service_area_text || '',
      ].join(' ').toLowerCase().includes(needle);
      return cityMatches && queryMatches;
    });
  }, [cityFilter, organisations, query]);

  return (
    <main className="min-h-screen bg-green-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-6 md:py-12">
        <Link href="/" className="text-sm font-bold text-green-800 hover:underline">Back to home</Link>
        <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-green-700">Public rescue network</p>
            <h1 className="mt-2 text-3xl font-black leading-tight text-gray-950 md:text-4xl">Organisation Directory</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-700 md:text-base">
              Browse the live animal-help directory, then use nearby search for location-based filtering.
            </p>
          </div>
          <Link href="/find-help" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-green-700 px-5 py-3 text-sm font-black text-white hover:bg-green-800">
            Search nearby help
          </Link>
        </div>

        <section className="mt-6 rounded-2xl border border-green-100 bg-white p-4 shadow-sm md:p-5">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <label className="block">
              <span className="text-xs font-black uppercase tracking-wide text-gray-500">Search</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                placeholder="Name, area, service, or address"
              />
            </label>
            <label className="block">
              <span className="text-xs font-black uppercase tracking-wide text-gray-500">City</span>
              <select
                value={cityFilter}
                onChange={(event) => setCityFilter(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-base outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="">All cities</option>
                {cities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold text-gray-600">
            <span className="rounded-full bg-green-50 px-3 py-1 text-green-800">{totalCount || organisations.length} live listings</span>
            <span className="rounded-full bg-gray-100 px-3 py-1">{filteredOrganisations.length} shown</span>
            <span className="rounded-full bg-gray-100 px-3 py-1">{cities.length || 0} cities</span>
          </div>
          {error && <p className="mt-3 text-sm font-semibold text-amber-700">{error}</p>}
        </section>

        {loading ? (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center font-bold text-gray-600 shadow-sm">
            Loading live directory...
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOrganisations.map((org) => {
              const phone = org.contacts.find((contact) => contact.type === 'phone' && contact.is_primary)?.value ||
                org.contacts.find((contact) => contact.type === 'phone')?.value;
              const emergencyPhone = org.contacts.find((contact) => contact.type === 'phone' && contact.is_emergency)?.value;
              const status = org.verification_status.replace(/_/g, ' ');

              return (
                <article key={org.id} className="flex min-h-[280px] flex-col rounded-2xl border border-black/5 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-black capitalize text-green-800">
                      {status}
                    </span>
                    {emergencyPhone && (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-black text-red-800">Emergency contact</span>
                    )}
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-black uppercase text-gray-700">
                      {org.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h2 className="mt-4 line-clamp-2 text-xl font-black leading-tight text-gray-950">{org.name}</h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-700">
                    {org.description || 'Animal-help listing with public contact information.'}
                  </p>
                  <p className="mt-4 line-clamp-2 text-sm font-semibold text-gray-600">
                    {[org.address, org.service_area_text].filter(Boolean).join(' • ')}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="mb-3 flex items-center justify-between text-xs font-black uppercase tracking-wide text-gray-500">
                      <span>Trust {org.trust_score}/100</span>
                      <span>{formatLastVerified(org.last_verified_at)}</span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {phone && (
                        <a href={`tel:${phone}`} className="rounded-xl bg-green-700 px-4 py-3 text-center text-sm font-black text-white hover:bg-green-800">
                          Call
                        </a>
                      )}
                      <Link href={`/directory/detail?id=${org.id}`} className="rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-black text-gray-900 hover:bg-gray-200">
                        View details
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && filteredOrganisations.length === 0 && (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-gray-900">No matching listings</p>
            <p className="mt-2 text-sm text-gray-600">Clear the search or city filter to browse all organisations.</p>
          </div>
        )}
      </div>
    </main>
  );
}
