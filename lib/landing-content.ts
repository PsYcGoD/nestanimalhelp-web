import { landingMedia as staticLandingMedia } from '@/lib/static-data';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

export type LandingMediaItem = {
  id: string;
  src: string;
  alt: string;
  title: string;
  caption: string;
  mediaType: 'image' | 'video';
  sortOrder: number;
  isActive: boolean;
};

export type LiveUpdateType = 'rescue' | 'review' | 'event' | 'volunteer' | 'ngo' | 'emergency' | 'admin';

export type LiveUpdateItem = {
  id: string;
  type: LiveUpdateType;
  title: string;
  description: string;
  city: string;
  actorName: string | null;
  organisationName: string | null;
  imageUrl: string | null;
  status: 'pending' | 'approved' | 'rejected';
  isPinned: boolean;
  occurredAt: string;
};

export const fallbackLandingMedia: LandingMediaItem[] = staticLandingMedia.map((item, index) => ({
  id: `fallback-${index}`,
  src: item.src,
  alt: item.alt,
  title: item.title,
  caption: item.caption,
  mediaType: 'image',
  sortOrder: index + 1,
  isActive: true,
}));

export const fallbackLiveUpdates: LiveUpdateItem[] = [
  {
    id: 'fallback-rescue-andheri',
    type: 'rescue',
    title: 'Injured dog routed to urgent care',
    description: 'A Mumbai user found a limping street dog, called through NEST, and reached a nearby clinic contact in minutes.',
    city: 'Andheri, Mumbai',
    actorName: 'NEST caller',
    organisationName: 'Mumbai rescue network',
    imageUrl: '/landing/rescue-clinic.png',
    status: 'approved',
    isPinned: true,
    occurredAt: '2026-07-07T17:45:00+05:30',
  },
  {
    id: 'fallback-review-paws',
    type: 'review',
    title: 'Emergency helpline review added',
    description: 'A caller marked a rescue contact as responsive after receiving guidance for an injured puppy.',
    city: 'Mumbai',
    actorName: 'Community review',
    organisationName: 'PAWS Mumbai Emergency',
    imageUrl: null,
    status: 'approved',
    isPinned: false,
    occurredAt: '2026-07-07T16:30:00+05:30',
  },
  {
    id: 'fallback-volunteer',
    type: 'volunteer',
    title: 'Volunteer follow-up accepted',
    description: 'A helper joined a monsoon rescue follow-up and shared location notes with the city group.',
    city: 'Thane',
    actorName: 'Verified helper',
    organisationName: 'NEST Animal Help',
    imageUrl: '/landing/rescue-ambulance.png',
    status: 'approved',
    isPinned: false,
    occurredAt: '2026-07-07T14:15:00+05:30',
  },
];

export async function getLandingMedia(): Promise<LandingMediaItem[]> {
  if (!isSupabaseConfigured) return fallbackLandingMedia;

  try {
    const { data, error } = await supabase
      .from('landing_media')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) return fallbackLandingMedia;

    return data.map((item: Record<string, unknown>, index: number) => ({
      id: String(item.id),
      src: String(item.image_url || item.src || fallbackLandingMedia[index % fallbackLandingMedia.length].src),
      alt: String(item.alt_text || item.alt || item.title || 'NEST Animal Help rescue image'),
      title: String(item.title || 'Rescue update'),
      caption: String(item.caption || ''),
      mediaType: item.media_type === 'video' ? 'video' : 'image',
      sortOrder: Number(item.sort_order || index + 1),
      isActive: item.is_active !== false,
    }));
  } catch (error) {
    console.error('Landing media fetch failed:', error);
    return fallbackLandingMedia;
  }
}

export async function getLiveUpdates(limit = 8): Promise<LiveUpdateItem[]> {
  if (!isSupabaseConfigured) return fallbackLiveUpdates;

  try {
    const { data, error } = await supabase
      .from('live_updates')
      .select('*')
      .eq('status', 'approved')
      .order('is_pinned', { ascending: false })
      .order('occurred_at', { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) return fallbackLiveUpdates;

    return data.map((item: Record<string, unknown>) => ({
      id: String(item.id),
      type: String(item.type || 'admin') as LiveUpdateType,
      title: String(item.title || 'Recent rescue update'),
      description: String(item.description || ''),
      city: String(item.city || 'India'),
      actorName: item.actor_name ? String(item.actor_name) : null,
      organisationName: item.organisation_name ? String(item.organisation_name) : null,
      imageUrl: item.image_url ? String(item.image_url) : null,
      status: String(item.status || 'approved') as LiveUpdateItem['status'],
      isPinned: Boolean(item.is_pinned),
      occurredAt: String(item.occurred_at || item.created_at || new Date().toISOString()),
    }));
  } catch (error) {
    console.error('Live updates fetch failed:', error);
    return fallbackLiveUpdates;
  }
}
