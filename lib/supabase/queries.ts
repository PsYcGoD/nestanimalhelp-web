import {
  animalTypes as staticAnimalTypes,
  cities as staticCities,
  getStaticOrganisation,
  organisations as staticOrganisations,
  type StaticOrganisation,
} from '@/lib/static-data';
import { isSupabaseConfigured, supabase } from './client';

export type NearbyOrganisation = {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  verification_status: string;
  trust_score: number;
  last_verified_at: string | null;
  is_24_7: boolean;
  is_emergency: boolean;
  services: Array<{
    type: string;
    is_24_7: boolean;
  }>;
  contacts: Array<{
    type: string;
    value: string;
    is_emergency: boolean;
  }>;
  animal_types: Array<{
    slug: string;
    name: string;
  }>;
  confidence_score?: number;
  trust_label?: string;
  total_ratings?: number;
  average_rating?: number | null;
  phone_checks?: number;
  phone_working_count?: number;
  phone_not_working_count?: number;
  total_reviews?: number;
  open_reports?: number;
};

export type DirectoryOrganisation = {
  id: string;
  name: string;
  type: string;
  description: string | null;
  address: string | null;
  service_area_text: string | null;
  verification_status: string;
  trust_score: number;
  last_verified_at: string | null;
  latitude: number | null;
  longitude: number | null;
  contacts: Array<{
    type: string;
    value: string;
    is_emergency: boolean;
    is_primary: boolean;
  }>;
};

export type SearchFilters = {
  latitude: number;
  longitude: number;
  maxDistanceKm?: number;
  animalType?: string;
  serviceType?: string;
  openNow?: boolean;
  emergencyOnly?: boolean;
  verifiedOnly?: boolean;
};

function staticToNearbyOrganisation(org: StaticOrganisation): NearbyOrganisation {
  return {
    id: org.id,
    name: org.name,
    type: org.type,
    address: org.address,
    latitude: org.latitude,
    longitude: org.longitude,
    distance_km: org.distance_km,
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
  };
}

function filterStaticOrganisations(filters: SearchFilters): NearbyOrganisation[] {
  return staticOrganisations
    .filter((org) => !filters.emergencyOnly || org.is_emergency)
    .filter((org) => !filters.verifiedOnly || org.verification_status !== 'unverified')
    .filter((org) => !filters.animalType || org.animal_types.some((animal) => animal.slug === filters.animalType))
    .filter((org) => !filters.serviceType || org.services.some((service) => service.type === filters.serviceType))
    .map(staticToNearbyOrganisation);
}

function staticToDirectoryOrganisation(org: StaticOrganisation): DirectoryOrganisation {
  return {
    id: org.id,
    name: org.name,
    type: org.type,
    description: org.description,
    address: org.address,
    service_area_text: org.city,
    verification_status: org.verification_status,
    trust_score: org.trust_score,
    last_verified_at: org.last_verified_at,
    latitude: org.latitude,
    longitude: org.longitude,
    contacts: org.contacts.flatMap((contact) => {
      const rows: DirectoryOrganisation['contacts'] = [];
      if (contact.phone) rows.push({ type: 'phone', value: contact.phone, is_emergency: org.is_emergency, is_primary: true });
      if (contact.whatsapp) rows.push({ type: 'whatsapp', value: contact.whatsapp, is_emergency: org.is_emergency, is_primary: false });
      if (contact.email) rows.push({ type: 'email', value: contact.email, is_emergency: false, is_primary: false });
      if (contact.website) rows.push({ type: 'website', value: contact.website, is_emergency: false, is_primary: false });
      return rows;
    }),
  };
}

export async function getDirectoryOrganisations(): Promise<{
  data: DirectoryOrganisation[];
  count: number;
  error: Error | null;
}> {
  const fallback = staticOrganisations.map(staticToDirectoryOrganisation);

  if (!isSupabaseConfigured) {
    return { data: fallback, count: fallback.length, error: null };
  }

  try {
    const { data: orgs, error, count } = await supabase
      .from('organisations')
      .select('id,name,type,description,address,service_area_text,verification_status,trust_score,last_verified_at,latitude,longitude,is_active', { count: 'exact' })
      .eq('is_active', true)
      .order('trust_score', { ascending: false })
      .order('name', { ascending: true })
      .range(0, 999);

    if (error) throw error;
    if (!orgs || orgs.length === 0) {
      return { data: fallback, count: fallback.length, error: null };
    }

    const ids = orgs.map((org: { id: string }) => org.id);
    const { data: contacts } = await supabase
      .from('organisation_contacts')
      .select('organisation_id,contact_type,value,is_emergency,is_primary,is_public')
      .in('organisation_id', ids)
      .eq('is_public', true);

    const contactsByOrg = new Map<string, DirectoryOrganisation['contacts']>();
    (contacts || []).forEach((contact: Record<string, unknown>) => {
      const organisationId = String(contact.organisation_id);
      const next = contactsByOrg.get(organisationId) || [];
      next.push({
        type: String(contact.contact_type || 'phone'),
        value: String(contact.value || ''),
        is_emergency: Boolean(contact.is_emergency),
        is_primary: Boolean(contact.is_primary),
      });
      contactsByOrg.set(organisationId, next);
    });

    return {
      data: orgs.map((org: Record<string, unknown>) => ({
        id: String(org.id),
        name: String(org.name || 'Animal help listing'),
        type: String(org.type || 'other'),
        description: org.description ? String(org.description) : null,
        address: org.address ? String(org.address) : null,
        service_area_text: org.service_area_text ? String(org.service_area_text) : null,
        verification_status: String(org.verification_status || 'source_verified'),
        trust_score: Number(org.trust_score || 0),
        last_verified_at: org.last_verified_at ? String(org.last_verified_at) : null,
        latitude: org.latitude === null || org.latitude === undefined ? null : Number(org.latitude),
        longitude: org.longitude === null || org.longitude === undefined ? null : Number(org.longitude),
        contacts: contactsByOrg.get(String(org.id)) || [],
      })),
      count: count || orgs.length,
      error: null,
    };
  } catch (err) {
    console.error('Get directory organisations error:', err);
    return {
      data: fallback,
      count: fallback.length,
      error: err instanceof Error ? err : new Error('Could not load directory'),
    };
  }
}

export async function searchNearbyOrganisations(
  filters: SearchFilters
): Promise<{ data: NearbyOrganisation[] | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { data: filterStaticOrganisations(filters), error: null };
  }

  try {
    const { data, error } = await supabase.rpc('search_nearby_organisations', {
      lat: filters.latitude,
      lng: filters.longitude,
      max_distance_km: filters.maxDistanceKm || 50,
      animal_type_slug: filters.animalType || null,
      service_type: filters.serviceType || null,
      open_now: filters.openNow || false,
      emergency_only: filters.emergencyOnly || false,
      verified_only: filters.verifiedOnly || false,
    });

    if (error) {
      console.error('Supabase RPC error:', error);
      return { data: filterStaticOrganisations(filters), error: null };
    }

    const rows = data as NearbyOrganisation[];
    return { data: rows.length > 0 ? rows : filterStaticOrganisations(filters), error: null };
  } catch (err) {
    console.error('Search nearby organisations error:', err);
    return { data: filterStaticOrganisations(filters), error: null };
  }
}

export async function getOrganisationById(id: string) {
  const staticOrganisation = getStaticOrganisation(id);
  if (staticOrganisation || !isSupabaseConfigured) {
    return {
      data: staticOrganisation,
      error: staticOrganisation ? null : new Error('Listing not found.'),
    };
  }

  try {
    const { data: org, error: orgError } = await supabase
      .from('organisations')
      .select('*')
      .eq('id', id)
      .single();

    if (orgError) throw orgError;

    const { data: contacts } = await supabase
      .from('organisation_contacts')
      .select('*')
      .eq('organisation_id', id)
      .eq('is_public', true);

    const { data: services } = await supabase
      .from('listing_services')
      .select('*')
      .eq('organisation_id', id);

    const { data: animalTypes } = await supabase
      .from('organisation_animal_types')
      .select('animal_type_id, support_level, animal_types(slug, name)')
      .eq('organisation_id', id);

    const { data: hours } = await supabase
      .from('opening_hours')
      .select('*')
      .eq('organisation_id', id)
      .order('day_of_week', { ascending: true });

    const { data: trustSummary } = await supabase
      .from('organisation_trust_summary')
      .select('*')
      .eq('organisation_id', id)
      .maybeSingle();

    return {
      data: {
        ...org,
        contacts: contacts || [],
        services: services || [],
        animal_types: animalTypes || [],
        opening_hours: hours || [],
        trust_summary: trustSummary || null,
      },
      error: null,
    };
  } catch (err) {
    console.error('Get organisation error:', err);
    return {
      data: staticOrganisation,
      error: staticOrganisation ? null : err instanceof Error ? err : new Error('Unknown error'),
    };
  }
}

export async function getRegions(countryId: string, type?: 'state' | 'city' | 'district' | 'area') {
  if (!isSupabaseConfigured) {
    return { data: type === 'city' || !type ? staticCities : [], error: null };
  }

  try {
    let query = supabase
      .from('regions')
      .select('*')
      .eq('country_id', countryId)
      .order('name', { ascending: true });

    if (type) {
      query = query.eq('type', type);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data: data && data.length > 0 ? data : staticCities, error: null };
  } catch (err) {
    console.error('Get regions error:', err);
    return { data: staticCities, error: null };
  }
}

export async function getAnimalTypes() {
  if (!isSupabaseConfigured) {
    return { data: staticAnimalTypes, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('animal_types')
      .select('*')
      .is('parent_id', null)
      .order('name', { ascending: true });

    if (error) throw error;
    return { data: data && data.length > 0 ? data : staticAnimalTypes, error: null };
  } catch (err) {
    console.error('Get animal types error:', err);
    return { data: staticAnimalTypes, error: null };
  }
}

export async function reportListingIssue(report: {
  organisationId?: string;
  contactId?: string;
  issueType: string;
  note?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}) {
  try {
    const { data, error } = await supabase
      .from('listing_reports')
      .insert({
        organisation_id: report.organisationId || null,
        contact_id: report.contactId || null,
        issue_type: report.issueType,
        note: report.note || null,
        severity: report.severity || 'medium',
        status: 'open',
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    console.error('Report listing issue error:', err);
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    };
  }
}

export async function logPhoneFeedback(feedback: {
  organisationId: string;
  phoneNumber: string;
  callSuccessful: boolean;
  wasHelpful?: boolean;
  notes?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('phone_verification_log')
      .insert({
        organisation_id: feedback.organisationId,
        phone_number: feedback.phoneNumber,
        call_successful: feedback.callSuccessful,
        was_helpful: feedback.wasHelpful ?? null,
        notes: feedback.notes || null,
      })
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    console.error('Phone feedback error:', err);
    return {
      data: null,
      error: err instanceof Error ? err : new Error('Unknown error'),
    };
  }
}

export function getTrustProfile(org: {
  trust_score?: number;
  confidence_score?: number;
  trust_label?: string;
  phone_checks?: number;
  phone_working_count?: number;
  phone_not_working_count?: number;
  total_ratings?: number;
  total_reviews?: number;
  open_reports?: number;
  verification_status?: string;
}) {
  const score = org.confidence_score ?? org.trust_score ?? 0;
  const label =
    org.trust_label ||
    (org.verification_status === 'source_verified'
      ? 'Google-listed'
      : score >= 80
        ? 'High confidence'
        : 'Needs recheck');

  const tone =
    label === 'Verified' || label === 'Community confirmed'
      ? 'green'
      : label === 'High confidence'
        ? 'blue'
        : label === 'Reported issue'
          ? 'red'
          : label === 'Needs recheck'
            ? 'yellow'
            : 'gray';

  const detail = [
    org.phone_checks ? `${org.phone_checks} call checks` : null,
    org.phone_working_count ? `${org.phone_working_count} worked` : null,
    org.total_ratings ? `${org.total_ratings} ratings` : null,
    org.total_reviews ? `${org.total_reviews} reviews` : null,
    org.open_reports ? `${org.open_reports} open reports` : null,
  ]
    .filter(Boolean)
    .join(' / ');

  return {
    score,
    label,
    tone,
    detail: detail || 'Based on source metadata. Please confirm before travelling.',
  };
}

export function isOrganisationOpen(
  hours: Array<{
    day_of_week: number;
    open_time: string | null;
    close_time: string | null;
    is_closed: boolean;
    is_24_hours: boolean;
  }>
): boolean {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = now.toTimeString().slice(0, 5);

  const todayHours = hours.find((h) => h.day_of_week === dayOfWeek);
  if (!todayHours) return false;

  if (todayHours.is_24_hours) return true;
  if (todayHours.is_closed) return false;

  if (todayHours.open_time && todayHours.close_time) {
    return currentTime >= todayHours.open_time && currentTime <= todayHours.close_time;
  }

  return false;
}

export function getVerificationBadgeText(
  status: string,
  lastVerified: string | null
): { text: string; color: string } {
  const isStale = lastVerified
    ? Date.now() - new Date(lastVerified).getTime() > 1000 * 60 * 60 * 24 * 90
    : false;

  if (isStale && status !== 'unverified') {
    return { text: 'Needs Re-verification', color: 'yellow' };
  }

  const badges: Record<string, { text: string; color: string }> = {
    admin_verified: { text: 'Admin Verified', color: 'green' },
    organisation_claimed: { text: 'Organisation Claimed', color: 'blue' },
    phone_verified: { text: 'Phone Verified', color: 'teal' },
    community_confirmed: { text: 'Community Confirmed', color: 'purple' },
    source_verified: { text: 'Source Verified', color: 'gray' },
    stale_verification: { text: 'Needs Re-verification', color: 'yellow' },
    flagged: { text: 'Reported Issues', color: 'red' },
    suspended: { text: 'Suspended', color: 'red' },
    unverified: { text: 'Unverified', color: 'gray' },
  };

  return badges[status] || badges.unverified;
}

export function getVerificationBadgeClasses(color: string) {
  const classes: Record<string, string> = {
    green: 'bg-green-100 text-green-800',
    blue: 'bg-blue-100 text-blue-800',
    teal: 'bg-teal-100 text-teal-800',
    purple: 'bg-purple-100 text-purple-800',
    gray: 'bg-gray-100 text-gray-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
  };

  return classes[color] || classes.gray;
}

export function formatLastVerified(date: string | null): string {
  if (!date) return 'Never verified';

  const verified = new Date(date);
  const now = new Date();
  const daysAgo = Math.floor(
    (now.getTime() - verified.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysAgo === 0) return 'Verified today';
  if (daysAgo === 1) return 'Verified yesterday';
  if (daysAgo < 7) return `Verified ${daysAgo} days ago`;
  if (daysAgo < 30) return `Verified ${Math.floor(daysAgo / 7)} weeks ago`;
  if (daysAgo < 90) return `Verified ${Math.floor(daysAgo / 30)} months ago`;
  return 'Last verified over 3 months ago';
}
