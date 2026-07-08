'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { animalTypes, buildWhatsAppEmergencyText, cities, helplines, organisations } from '@/lib/static-data';
import { searchNearbyOrganisations, formatLastVerified, type NearbyOrganisation } from '@/lib/supabase/queries';

type Step = 'animal' | 'problem' | 'location' | 'results';

const problems = [
  'Accident or injury',
  'Bleeding',
  'Not moving',
  'Poisoning',
  'Baby animal alone',
  'Abuse or cruelty',
  'Trapped animal',
  'Sick or weak',
  'Delivery or birth issue',
  'Other',
];

const firstAidSteps = [
  'Keep people away and reduce noise.',
  'Do not give human medicines or force food or water.',
  'Call before moving the animal unless it is in immediate road danger.',
  'Use cloth, cardboard, or a board to reduce movement during transport.',
];

const locationSuggestionSeeds = [
  ...cities.map((city) => city.name),
  ...organisations.flatMap((org) => [org.city, org.address]),
  ...helplines.map((line) => line.scope),
  'Andheri, Mumbai',
  'Bandra, Mumbai',
  'Dadar, Mumbai',
  'Worli, Mumbai',
  'Powai, Mumbai',
  'Borivali, Mumbai',
  'Near me',
  'Share current location',
];

const locationSuggestions = Array.from(new Set(locationSuggestionSeeds))
  .filter((item) => item && item !== 'National' && item !== 'India')
  .slice(0, 18);

const LOCATION_STORAGE_KEY = 'nest:lastDetectedLocationLabel';

const emergencyCityCoordinates = [
  { names: ['mumbai', 'andheri', 'bandra', 'dadar', 'worli', 'powai', 'borivali', 'thane', 'navi mumbai'], lat: 19.076, lng: 72.8777, label: 'Mumbai' },
  { names: ['pune'], lat: 18.5204, lng: 73.8567, label: 'Pune' },
  { names: ['delhi', 'new delhi', 'gurgaon', 'gurugram', 'noida'], lat: 28.7041, lng: 77.1025, label: 'Delhi' },
  { names: ['goa', 'panaji', 'panjim', 'margao'], lat: 15.2993, lng: 74.124, label: 'Goa' },
  { names: ['bengaluru', 'bangalore'], lat: 12.9716, lng: 77.5946, label: 'Bengaluru' },
  { names: ['chennai'], lat: 13.0827, lng: 80.2707, label: 'Chennai' },
  { names: ['hyderabad'], lat: 17.385, lng: 78.4867, label: 'Hyderabad' },
  { names: ['kolkata'], lat: 22.5726, lng: 88.3639, label: 'Kolkata' },
  { names: ['ahmedabad'], lat: 23.0225, lng: 72.5714, label: 'Ahmedabad' },
  { names: ['jaipur'], lat: 26.9124, lng: 75.7873, label: 'Jaipur' },
];

function resolveEmergencyLocation(value: string) {
  const normalized = value.toLowerCase();
  const knownCity = emergencyCityCoordinates.find((city) =>
    city.names.some((name) => normalized.includes(name)),
  );

  if (knownCity) return knownCity;

  const staticCity = cities.find((city) => normalized.includes(city.name.toLowerCase()));
  if (staticCity) return { lat: staticCity.latitude, lng: staticCity.longitude, label: staticCity.name };

  return emergencyCityCoordinates[0];
}

function staticEmergencyToNearby(): NearbyOrganisation[] {
  return organisations
    .filter((org) => org.is_emergency)
    .map((org, index) => ({
      id: org.id,
      name: org.name,
      type: org.type,
      address: org.address,
      latitude: org.latitude,
      longitude: org.longitude,
      distance_km: org.distance_km || index + 1,
      verification_status: org.verification_status,
      trust_score: org.trust_score,
      last_verified_at: org.last_verified_at,
      is_24_7: org.is_24_7,
      is_emergency: org.is_emergency,
      services: org.services,
      contacts: org.contacts.flatMap((contact) => {
        const rows: NearbyOrganisation['contacts'] = [];
        if (contact.phone) rows.push({ type: 'phone', value: contact.phone, is_emergency: org.is_emergency });
        if (contact.whatsapp) rows.push({ type: 'whatsapp', value: contact.whatsapp, is_emergency: org.is_emergency });
        return rows;
      }),
      animal_types: org.animal_types,
    }));
}

function storeLastLocation(value: string) {
  const parts = value.split(',').map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return;

  window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify({
    area: parts.length > 1 ? parts[0] : '',
    city: parts.length > 1 ? parts[1] : parts[0],
    region: '',
  }));
}

export default function EmergencyPage() {
  const [step, setStep] = useState<Step>('animal');
  const [animalType, setAnimalType] = useState('');
  const [problem, setProblem] = useState('');
  const [location, setLocation] = useState('');
  const [emergencyResults, setEmergencyResults] = useState<NearbyOrganisation[]>(staticEmergencyToNearby());
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [emergencyError, setEmergencyError] = useState<string | null>(null);

  const selectedAnimal = animalTypes.find((animal) => animal.slug === animalType)?.name || 'Animal';
  const whatsappText = buildWhatsAppEmergencyText({
    animal: selectedAnimal,
    problem,
    location,
  });
  const locationQuery = location.trim().toLowerCase();
  const visibleLocationSuggestions = locationSuggestions
    .filter((item) => {
      if (!locationQuery) return true;
      const suggestion = item.toLowerCase();
      return suggestion.startsWith(locationQuery) || suggestion.includes(locationQuery);
    })
    .slice(0, 6);

  useEffect(() => {
    const prefilledLocation = new URLSearchParams(window.location.search).get('location')?.trim();
    if (!prefilledLocation) return;

    window.setTimeout(() => {
      setLocation(prefilledLocation);
      setStep('location');
      storeLastLocation(prefilledLocation);
    }, 0);
  }, []);

  useEffect(() => {
    if (step !== 'results') return;

    let active = true;
    const resolvedLocation = resolveEmergencyLocation(location);

    async function loadEmergencyResults() {
      setEmergencyLoading(true);
      setEmergencyError(null);

      const { data, error } = await searchNearbyOrganisations({
        latitude: resolvedLocation.lat,
        longitude: resolvedLocation.lng,
        maxDistanceKm: 50,
        animalType: animalType && animalType !== 'unknown' ? animalType : undefined,
        emergencyOnly: false,
        verifiedOnly: false,
        openNow: false,
      });

      if (!active) return;

      if (error || !data || data.length === 0) {
        setEmergencyResults(staticEmergencyToNearby());
        setEmergencyError('Showing core emergency contacts while local listings refresh.');
      } else {
        const ranked = data
          .filter((org) => org.contacts.some((contact) => contact.type === 'phone'))
          .sort((a, b) => {
            if (a.is_24_7 !== b.is_24_7) return a.is_24_7 ? -1 : 1;
            if (a.is_emergency !== b.is_emergency) return a.is_emergency ? -1 : 1;
            return a.distance_km - b.distance_km;
          })
          .slice(0, 12);
        setEmergencyResults(ranked.length ? ranked : data.slice(0, 12));
      }

      setEmergencyLoading(false);
    }

    loadEmergencyResults();

    return () => {
      active = false;
    };
  }, [animalType, location, step]);

  function resetFlow() {
    setStep('animal');
    setAnimalType('');
    setProblem('');
    setLocation('');
  }

  return (
    <main className="min-h-screen bg-red-50 pb-24 md:pb-0">
      <div className="mx-auto max-w-5xl px-4 py-5 md:py-8">
        <Link href="/" className="hidden text-red-800 hover:underline md:inline">Back to home</Link>

        <div className="rounded-2xl border bg-white p-5 shadow-sm md:mt-6 md:p-6">
          <p className="text-xs font-black uppercase tracking-wide text-red-700 md:text-sm">Emergency flow</p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-gray-950 md:text-4xl">Get animal help now</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-700 md:text-base">
            Answer three quick questions. NEST will show call links, first-aid steps, directions, and a WhatsApp-ready rescue message.
          </p>
          <div className="mt-5 grid grid-cols-4 gap-1.5 text-xs md:gap-2 md:text-sm">
            {['Animal', 'Problem', 'Location', 'Results'].map((label, index) => {
              const active = ['animal', 'problem', 'location', 'results'][index] === step;
              return (
                <div key={label} className={active ? 'rounded-lg bg-red-700 px-2 py-2 text-center font-bold text-white md:px-3' : 'rounded-lg bg-gray-100 px-2 py-2 text-center font-semibold text-gray-700 md:px-3'}>
                  {index + 1}. {label}
                </div>
              );
            })}
          </div>
        </div>

        {step === 'animal' && (
          <section className="mt-4 rounded-2xl border bg-white p-5 shadow-sm md:mt-6 md:p-6">
            <h2 className="text-2xl font-black text-gray-950">What animal needs help?</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {animalTypes.concat([{ slug: 'unknown', name: 'Not sure' }]).map((animal) => (
                <button
                  key={animal.slug}
                  onClick={() => {
                    setAnimalType(animal.slug);
                    setStep('problem');
                  }}
                  className="min-h-14 rounded-xl border px-4 py-3 text-left font-bold text-gray-900 transition hover:border-red-500 hover:bg-red-50 active:scale-[0.99] md:py-4"
                >
                  {animal.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 'problem' && (
          <section className="mt-4 rounded-2xl border bg-white p-5 shadow-sm md:mt-6 md:p-6">
            <h2 className="text-2xl font-black text-gray-950">What happened?</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {problems.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setProblem(item);
                    setStep('location');
                  }}
                  className="min-h-14 rounded-xl border px-4 py-3 text-left font-bold text-gray-900 transition hover:border-red-500 hover:bg-red-50 active:scale-[0.99] md:py-4"
                >
                  {item}
                </button>
              ))}
            </div>
            <button onClick={() => setStep('animal')} className="mt-5 text-gray-700 hover:text-red-700">
              Back
            </button>
          </section>
        )}

        {step === 'location' && (
          <section className="mt-4 rounded-2xl border bg-white p-5 shadow-sm md:mt-6 md:p-6">
            <h2 className="text-2xl font-black text-gray-950">Where is the animal?</h2>
            <input
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
                if (event.target.value.trim()) storeLastLocation(event.target.value);
              }}
              placeholder="Area, city, landmark, or map location"
              className="mt-4 w-full rounded-xl border px-4 py-3 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 md:text-lg"
              autoFocus
            />
            <div className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                {locationQuery ? 'Suggested matches' : 'Popular locations'}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {visibleLocationSuggestions.length > 0 ? (
                  visibleLocationSuggestions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setLocation(item);
                        storeLastLocation(item);
                      }}
                      className="rounded-full border border-red-100 bg-red-50 px-3 py-2 text-sm font-bold text-red-800 transition hover:border-red-300 hover:bg-red-100 active:scale-[0.98]"
                    >
                      {item}
                    </button>
                  ))
                ) : (
                  <span className="rounded-full bg-gray-100 px-3 py-2 text-sm text-gray-600">
                    Keep typing the area, city, or landmark.
                  </span>
                )}
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => setStep('results')}
                disabled={!location.trim()}
                className="min-h-12 rounded-xl bg-red-700 px-5 py-3 font-bold text-white hover:bg-red-800 disabled:bg-gray-400"
              >
                Find help now
              </button>
              <button onClick={() => setStep('problem')} className="min-h-12 rounded-xl border px-5 py-3 font-semibold text-gray-800 hover:bg-gray-50">
                Back
              </button>
            </div>
          </section>
        )}

        {step === 'results' && (
          <section className="mt-6 space-y-6">
            <div className="rounded-lg border bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                <div>
                  <h2 className="text-2xl font-black text-gray-950 md:text-3xl">Emergency help near {location}</h2>
                  <p className="mt-2 text-gray-700">{selectedAnimal} - {problem}</p>
                </div>
                <button onClick={resetFlow} className="rounded-lg border px-4 py-2 font-semibold text-gray-800 hover:bg-gray-50">
                  Start over
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_0.85fr]">
              <div className="space-y-4">
                {emergencyLoading && (
                  <div className="rounded-lg border bg-white p-6 text-center font-bold text-gray-600 shadow-sm">
                    Finding live emergency contacts near {resolveEmergencyLocation(location).label}...
                  </div>
                )}
                {emergencyError && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">
                    {emergencyError}
                  </div>
                )}
                {!emergencyLoading && (
                  <div className="rounded-lg border bg-white p-4 text-sm font-bold text-gray-700 shadow-sm">
                    Showing {emergencyResults.length} nearby rescue, clinic, hospital, and NGO contacts around {resolveEmergencyLocation(location).label}.
                  </div>
                )}
                {emergencyResults.map((org) => {
                  const phone = org.contacts.find((contact) => contact.type === 'phone' && contact.is_emergency)?.value ||
                    org.contacts.find((contact) => contact.type === 'phone')?.value;
                  return (
                    <article key={org.id} className="rounded-lg border bg-white p-6 shadow-sm">
                      <div className="flex flex-wrap gap-2">
                        {(org.is_emergency || org.is_24_7) && (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">Emergency route</span>
                        )}
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">{org.verification_status.replace(/_/g, ' ')}</span>
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{org.distance_km} km</span>
                      </div>
                      <h3 className="mt-4 text-2xl font-bold text-gray-950">{org.name}</h3>
                      <p className="mt-2 text-gray-700">
                        {org.services?.length
                          ? org.services.slice(0, 3).map((service) => service.type.replace(/_/g, ' ')).join(', ')
                          : 'Animal-help contact'}
                      </p>
                      <p className="mt-3 text-sm text-gray-600">{org.address}</p>
                      <p className="mt-2 text-xs font-semibold text-gray-500">{formatLastVerified(org.last_verified_at)}</p>
                      <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        {phone && (
                          <a href={`tel:${phone}`} className="rounded-lg bg-red-700 px-4 py-3 text-center font-semibold text-white hover:bg-red-800">
                            Call {phone}
                          </a>
                        )}
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${org.latitude},${org.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-blue-700 px-4 py-3 text-center font-semibold text-white hover:bg-blue-800"
                        >
                          Directions
                        </a>
                        <Link href={`/directory/detail?id=${org.id}`} className="rounded-lg bg-gray-100 px-4 py-3 text-center font-semibold text-gray-900 hover:bg-gray-200">
                          Details
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="space-y-4">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-5">
                  <h3 className="text-xl font-bold text-amber-950">While help is arranged</h3>
                  <ol className="mt-4 space-y-3 text-amber-950">
                    {firstAidSteps.map((item, index) => (
                      <li key={item} className="flex gap-3">
                        <span className="font-bold">{index + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-lg border bg-white p-5 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-950">Share report</h3>
                  <p className="mt-2 text-gray-700">Send a clean rescue message to a WhatsApp group or local responder.</p>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block rounded-lg bg-green-700 px-4 py-3 text-center font-semibold text-white hover:bg-green-800"
                  >
                    Share on WhatsApp
                  </a>
                </div>
              </aside>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
