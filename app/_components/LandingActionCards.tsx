'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const LOCATION_STORAGE_KEY = 'nest:lastDetectedLocationLabel';

type LocationLabel = {
  area: string;
  city: string;
  region: string;
};

const fallbackLocation: LocationLabel = {
  area: '',
  city: 'Mumbai',
  region: 'Maharashtra',
};

function cleanPart(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function buildDisplayLocation(location: LocationLabel) {
  const city = location.city || location.region || 'your city';
  if (location.area && location.area.toLowerCase() !== city.toLowerCase()) {
    return `${location.area}, ${city}`;
  }
  return city;
}

function parseStoredLocation(value: string | null): LocationLabel | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<LocationLabel>;
    const city = cleanPart(parsed.city);
    if (!city) return null;
    return {
      area: cleanPart(parsed.area),
      city,
      region: cleanPart(parsed.region),
    };
  } catch {
    return null;
  }
}

function pickLocationFromAddress(address: Record<string, unknown>): LocationLabel {
  const area =
    cleanPart(address.suburb) ||
    cleanPart(address.neighbourhood) ||
    cleanPart(address.city_district) ||
    cleanPart(address.quarter) ||
    cleanPart(address.residential);

  const city =
    cleanPart(address.city) ||
    cleanPart(address.town) ||
    cleanPart(address.village) ||
    cleanPart(address.county) ||
    cleanPart(address.state_district);

  return {
    area,
    city: city || cleanPart(address.state) || fallbackLocation.city,
    region: cleanPart(address.state),
  };
}

export default function LandingActionCards() {
  const [location, setLocation] = useState<LocationLabel>(fallbackLocation);

  useEffect(() => {
    const storedLocation = parseStoredLocation(window.localStorage.getItem(LOCATION_STORAGE_KEY));
    if (storedLocation) {
      window.setTimeout(() => setLocation(storedLocation), 0);
    }

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const params = new URLSearchParams({
            format: 'jsonv2',
            lat: String(position.coords.latitude),
            lon: String(position.coords.longitude),
            zoom: '14',
            addressdetails: '1',
          });
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`);
          if (!response.ok) return;

          const data = await response.json();
          const nextLocation = pickLocationFromAddress(data.address || {});
          setLocation(nextLocation);
          window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(nextLocation));
        } catch {
          // Keep the stored or fallback city if reverse geocoding is unavailable.
        }
      },
      () => {
        // Permission denied is fine; the stored city/fallback still keeps the card useful.
      },
      { maximumAge: 1000 * 60 * 30, timeout: 7000 },
    );
  }, []);

  const displayLocation = buildDisplayLocation(location);
  const emergencyHref = useMemo(
    () => `/emergency?location=${encodeURIComponent(displayLocation)}`,
    [displayLocation],
  );

  const actions = [
    {
      href: emergencyHref,
      title: 'Emergency help now',
      copy: 'Three steps: animal, problem, location. Then call, WhatsApp text, and directions.',
      className: 'bg-red-600 text-white hover:bg-red-700',
    },
    {
      href: '/find-help',
      title: 'Find nearby help',
      copy: 'Search by city, animal type, emergency availability, trust score, and verification.',
      className: 'bg-green-700 text-white hover:bg-green-800',
    },
    {
      href: emergencyHref,
      title: `${displayLocation} helplines`,
      copy: `Rescue, hospital, NGO, and emergency contacts near ${displayLocation}.`,
      className: 'bg-blue-700 text-white hover:bg-blue-800',
    },
  ];

  return (
    <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-3">
      {actions.map((action) => (
        <Link
          key={action.title}
          href={action.href}
          className={`group flex min-h-0 flex-col rounded-2xl p-4 shadow-sm transition duration-200 active:scale-[0.98] sm:p-5 md:min-h-48 ${action.className}`}
        >
          <span className="block text-lg font-black leading-snug lg:text-xl">{action.title}</span>
          <span className="mt-3 block text-sm leading-6 opacity-90">{action.copy}</span>
          <span className="mt-4 inline-flex text-sm font-black opacity-90 transition-transform group-hover:translate-x-1 md:mt-auto">Open</span>
        </Link>
      ))}
    </div>
  );
}
