'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import { publicEvents } from '@/lib/static-data';

type EventItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  organizer_name: string;
  start_date: string;
  venue_name: string | null;
  venue_address: string | null;
  online_meeting_url: string | null;
  status: string;
  is_featured: boolean;
};

const fallbackEvents: EventItem[] = publicEvents.map((event, index) => ({
  id: event.id,
  title: event.title,
  description: event.description,
  category: event.category.toLowerCase().replace(/\s+/g, '_'),
  organizer_name: event.organizer,
  start_date: event.date,
  venue_name: event.location,
  venue_address: null,
  online_meeting_url: null,
  status: index === 0 ? 'ongoing' : 'upcoming',
  is_featured: index === 0,
}));

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>(fallbackEvents);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    async function loadEvents() {
      if (!isSupabaseConfigured) return;

      const { data } = await supabase
        .from('events')
        .select('id,title,description,category,organizer_name,start_date,venue_name,venue_address,online_meeting_url,status,is_featured')
        .in('status', ['upcoming', 'ongoing'])
        .order('start_date', { ascending: true });

      if (data && data.length > 0) {
        setEvents(data as EventItem[]);
      }
      setLoading(false);
    }

    loadEvents();
  }, []);

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Link href="/" className="text-green-800 hover:underline">Back to home</Link>
        <h1 className="mt-6 text-4xl font-bold text-gray-950">Events</h1>
        <p className="mt-3 max-w-2xl text-gray-700">Rescue drives, adoption camps, medical camps, training, and community animal-help events.</p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {loading ? (
            <p className="text-gray-600">Loading events...</p>
          ) : events.map((event) => (
            <article key={event.id} className="rounded-lg border bg-white p-6 shadow-sm">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">{event.status}</span>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{event.category.replace(/_/g, ' ')}</span>
                {event.is_featured && <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">Featured</span>}
              </div>
              <h2 className="mt-4 text-2xl font-bold text-gray-950">{event.title}</h2>
              <p className="mt-2 text-gray-700">{event.description}</p>
              <p className="mt-4 text-sm text-gray-700">By {event.organizer_name}</p>
              <p className="text-sm text-gray-700">{new Date(event.start_date).toLocaleString('en-IN')}</p>
              <p className="text-sm text-gray-600">{event.venue_name || event.venue_address || event.online_meeting_url || 'Location to be announced'}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
