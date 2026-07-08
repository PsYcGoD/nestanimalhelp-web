'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  searchNearbyOrganisations,
  getAnimalTypes,
  getRegions,
  getTrustProfile,
  logPhoneFeedback,
  formatLastVerified,
  type NearbyOrganisation,
  type SearchFilters,
} from '@/lib/supabase/queries';

export default function FindHelpPage() {
  // Location state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);

  // Search results
  const [organisations, setOrganisations] = useState<NearbyOrganisation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackStatus, setFeedbackStatus] = useState<Record<string, string>>({});

  // Filter state
  const [filters, setFilters] = useState({
    maxDistanceKm: 25,
    animalType: '',
    serviceType: '',
    openNow: false,
    emergencyOnly: false,
    verifiedOnly: false,
  });

  // Filter options
  const [animalTypes, setAnimalTypes] = useState<Array<{ slug: string; name: string }>>([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string; latitude: number; longitude: number }>>([]);

  // Load filter options on mount
  useEffect(() => {
    loadFilterOptions();
    requestLocation();
  }, []);

  async function loadFilterOptions() {
    // Load animal types
    const { data: animals } = await getAnimalTypes();
    if (animals) setAnimalTypes(animals);

    const { data: regions } = await getRegions('c1111111-1111-1111-1111-111111111111', 'city');
    if (regions) setCities(regions as Array<{ id: string; name: string; latitude: number; longitude: number }>);
  }

  // Request user location
  async function requestLocation() {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(location);
        setLocationLoading(false);
        // Auto-search with user's location
        performSearch(location);
      },
      (err) => {
        setLocationError(err.message || 'Unable to get your location');
        setLocationLoading(false);
      }
    );
  }

  // Select city from dropdown
  function selectCity(cityId: string) {
    const city = cities.find((c) => c.id === cityId);
    if (city && city.latitude && city.longitude) {
      const location = { lat: city.latitude, lng: city.longitude };
      setUserLocation(location);
      performSearch(location);
    }
  }

  // Perform search
  async function performSearch(location: { lat: number; lng: number } | null = userLocation) {
    if (!location) {
      setError('Please allow location access or select a city');
      return;
    }

    setLoading(true);
    setError(null);

    const searchParams: SearchFilters = {
      latitude: location.lat,
      longitude: location.lng,
      maxDistanceKm: filters.maxDistanceKm,
      animalType: filters.animalType || undefined,
      serviceType: filters.serviceType || undefined,
      openNow: filters.openNow,
      emergencyOnly: filters.emergencyOnly,
      verifiedOnly: filters.verifiedOnly,
    };

    const { data, error: searchError } = await searchNearbyOrganisations(searchParams);

    if (searchError) {
      setError(searchError.message);
      setLoading(false);
      return;
    }

    setOrganisations(data || []);
    setLoading(false);
  }

  async function submitCallFeedback(
    org: NearbyOrganisation,
    phoneNumber: string,
    callSuccessful: boolean,
    wasHelpful?: boolean
  ) {
    const key = `${org.id}-${phoneNumber}`;
    setFeedbackStatus((current) => ({ ...current, [key]: 'Saving feedback...' }));

    const { error: feedbackError } = await logPhoneFeedback({
      organisationId: org.id,
      phoneNumber,
      callSuccessful,
      wasHelpful,
    });

    setFeedbackStatus((current) => ({
      ...current,
      [key]: feedbackError ? 'Could not save feedback.' : 'Thanks. This improves NEST confidence.',
    }));
  }

  // Service type options
  const serviceTypes = [
    { value: '', label: 'All services' },
    { value: 'emergency_vet', label: 'Emergency vet' },
    { value: 'ambulance', label: 'Ambulance' },
    { value: 'rescue', label: 'Rescue' },
    { value: 'shelter', label: 'Shelter' },
    { value: 'wildlife_rescue', label: 'Wildlife rescue' },
    { value: 'bird_rescue', label: 'Bird rescue' },
    { value: 'cattle_rescue', label: 'Cattle rescue' },
    { value: 'cruelty_support', label: 'Cruelty support' },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-5 md:py-8">
        <section className="mb-4 rounded-2xl border border-green-100 bg-white p-5 shadow-sm md:p-6">
          <p className="text-xs font-black uppercase tracking-wide text-green-700">Find help near you</p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-gray-950 md:text-4xl">Nearby animal rescue, vets, and helplines</h1>
          <p className="mt-3 text-sm leading-6 text-gray-600 md:text-base">
            Use your location or choose a city. In urgent cases, open the emergency flow first.
          </p>
          <Link href="/emergency" className="mt-4 inline-flex min-h-12 items-center rounded-xl bg-red-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-red-600/20">
            Emergency help now
          </Link>
        </section>
        {/* Location Section */}
        <div className="mb-5 rounded-2xl bg-white p-5 shadow-lg md:mb-6 md:p-6">
          <h2 className="mb-4 text-2xl font-black text-gray-900">Your location</h2>
          
          {!userLocation && (
            <div className="space-y-4">
              <button
                onClick={requestLocation}
                disabled={locationLoading}
                className="flex min-h-12 w-full items-center justify-center space-x-2 rounded-xl bg-green-600 px-6 py-3 font-bold text-white hover:bg-green-700 disabled:bg-gray-400"
              >
                {locationLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Getting location...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Use My Current Location</span>
                  </>
                )}
              </button>

              <div className="flex items-center space-x-3">
                <div className="flex-1 border-t border-gray-300" />
                <span className="text-gray-500 text-sm">OR</span>
                <div className="flex-1 border-t border-gray-300" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select City
                </label>
                <select
                  onChange={(e) => selectCity(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-green-500 focus:ring-2 focus:ring-green-500"
                >
                  <option value="">-- Choose a city --</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {userLocation && (
            <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Location set</p>
                  <p className="text-sm text-gray-600">
                    {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setUserLocation(null)}
                className="text-green-600 hover:text-green-700 font-medium"
              >
                Change
              </button>
            </div>
          )}

          {locationError && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              {locationError}
            </div>
          )}
        </div>

        {/* Filters Section */}
        {userLocation && (
          <div className="mb-5 rounded-2xl bg-white p-5 shadow-lg md:mb-6 md:p-6">
            <h2 className="mb-4 text-xl font-black text-gray-900">Filter results</h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Distance */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Distance: {filters.maxDistanceKm} km
                </label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={filters.maxDistanceKm}
                  onChange={(e) => setFilters({ ...filters, maxDistanceKm: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              {/* Animal Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Animal Type
                </label>
                <select
                  value={filters.animalType}
                  onChange={(e) => setFilters({ ...filters, animalType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="">All Animals</option>
                  {animalTypes.map((type) => (
                    <option key={type.slug} value={type.slug}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Service Type
                </label>
                <select
                  value={filters.serviceType}
                  onChange={(e) => setFilters({ ...filters, serviceType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  {serviceTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Toggle Filters */}
            <div className="mt-4 flex flex-wrap gap-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.openNow}
                  onChange={(e) => setFilters({ ...filters, openNow: e.target.checked })}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <span className="text-sm font-medium text-gray-700">Open Now</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.emergencyOnly}
                  onChange={(e) => setFilters({ ...filters, emergencyOnly: e.target.checked })}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <span className="text-sm font-medium text-gray-700">24/7 Emergency Only</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.verifiedOnly}
                  onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <span className="text-sm font-medium text-gray-700">Verified Only</span>
              </label>
            </div>

            <button
              onClick={() => performSearch()}
              disabled={loading}
              className="mt-4 w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-semibold"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        )}

        {/* Results Section */}
        {userLocation && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                {organisations.length} Results Found
              </h2>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-4">
                {error}
              </div>
            )}

            {loading && (
              <div className="text-center py-12">
                <svg className="animate-spin h-12 w-12 mx-auto text-green-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="mt-4 text-gray-600">Finding help near you...</p>
              </div>
            )}

            {!loading && organisations.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl shadow">
                <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-xl font-semibold text-gray-700 mb-2">No results found</p>
                <p className="text-gray-500">Try adjusting your filters or increasing the search radius</p>
              </div>
            )}

            {/* Organization Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              {organisations.map((org) => {
                const trust = getTrustProfile(org);
                const phoneContact = org.contacts.find((c) => c.type === 'phone');
                const whatsappContact = org.contacts.find((c) => c.type === 'whatsapp');
                const trustClasses: Record<string, string> = {
                  green: 'bg-green-100 text-green-800',
                  blue: 'bg-blue-100 text-blue-800',
                  gray: 'bg-gray-100 text-gray-800',
                  yellow: 'bg-yellow-100 text-yellow-800',
                  red: 'bg-red-100 text-red-800',
                };

                return (
                  <div
                    key={org.id}
                    className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6 border border-gray-100"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{org.name}</h3>
                        <p className="text-sm text-gray-600">
                          📍 {org.address} • {org.distance_km} km away
                        </p>
                      </div>
                      <div className="ml-4">
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${trustClasses[trust.tone] || trustClasses.gray}`}>
                          {trust.label}
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Confidence</p>
                        <p className="text-sm font-black text-gray-950">{trust.score}/100</p>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-gray-600">{trust.detail}</p>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {org.is_24_7 && (
                        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold">
                          🚨 24/7 Emergency
                        </span>
                      )}
                      {org.trust_score >= 80 && (
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                          High confidence
                        </span>
                      )}
                      <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs">
                        {org.type.toUpperCase()}
                      </span>
                    </div>

                    {/* Animal Types */}
                    {org.animal_types.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs font-medium text-gray-600 mb-1">Animals Treated:</p>
                        <div className="flex flex-wrap gap-1">
                          {org.animal_types.map((animal) => (
                            <span
                              key={animal.slug}
                              className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs"
                            >
                              {animal.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      {phoneContact && (
                        <div className="col-span-2 grid gap-2 rounded-xl border border-green-100 bg-green-50 p-2">
                          <a
                            href={`tel:${phoneContact.value}`}
                            className="flex items-center justify-center space-x-2 rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <span>Call {phoneContact.value}</span>
                          </a>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => submitCallFeedback(org, phoneContact.value, true, true)}
                              className="rounded-lg bg-white px-2 py-2 text-xs font-black text-green-800 shadow-sm"
                            >
                              Worked
                            </button>
                            <button
                              type="button"
                              onClick={() => submitCallFeedback(org, phoneContact.value, false, false)}
                              className="rounded-lg bg-white px-2 py-2 text-xs font-black text-red-700 shadow-sm"
                            >
                              No answer
                            </button>
                            <button
                              type="button"
                              onClick={() => submitCallFeedback(org, phoneContact.value, false, false)}
                              className="rounded-lg bg-white px-2 py-2 text-xs font-black text-gray-700 shadow-sm"
                            >
                              Wrong
                            </button>
                          </div>
                          {feedbackStatus[`${org.id}-${phoneContact.value}`] && (
                            <p className="text-center text-xs font-semibold text-gray-600">
                              {feedbackStatus[`${org.id}-${phoneContact.value}`]}
                            </p>
                          )}
                        </div>
                      )}

                      {whatsappContact && (
                        <a
                          href={`https://wa.me/${whatsappContact.value.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center space-x-2 bg-emerald-500 text-white py-3 rounded-lg hover:bg-emerald-600 font-semibold"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                          </svg>
                          <span>WhatsApp</span>
                        </a>
                      )}

                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${org.latitude},${org.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                        <span>Directions</span>
                      </a>

                      <Link
                        href={`/directory/detail?id=${org.id}`}
                        className="flex items-center justify-center space-x-2 bg-gray-100 text-gray-800 py-3 rounded-lg hover:bg-gray-200 font-semibold"
                      >
                        <span>View Details</span>
                      </Link>
                    </div>

                    {/* Last Verified */}
                    <p className="text-xs text-gray-500 mt-3 text-center">
                      {formatLastVerified(org.last_verified_at)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
