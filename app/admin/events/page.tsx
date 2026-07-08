'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

interface Event {
  id: string;
  title: string;
  slug: string;
  category: string;
  organizer_name: string;
  start_date: string;
  status: string;
  venue_name: string;
  is_featured: boolean;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');

  useEffect(() => {
    loadEvents();
  }, [filter]);

  async function loadEvents() {
    setLoading(true);
    let query = supabase
      .from('events')
      .select('*')
      .order('start_date', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading events:', error);
    } else {
      setEvents(data || []);
    }
    setLoading(false);
  }

  async function toggleFeatured(id: string, current: boolean) {
    const { error } = await supabase
      .from('events')
      .update({ is_featured: !current })
      .eq('id', id);

    if (!error) loadEvents();
  }

  async function deleteEvent(id: string) {
    if (!confirm('Are you sure you want to delete this event?')) return;

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (!error) loadEvents();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Events</h2>
          <p className="text-gray-600 mt-1">Manage community events and activities</p>
        </div>
        <Link
          href="/admin/events/create"
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          + Create Event
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'upcoming', 'ongoing', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg capitalize transition ${
              filter === f
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No events found. <Link href="/admin/events/create" className="text-green-600 hover:underline">Create your first event</Link>
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="bg-white rounded-lg border shadow-sm overflow-hidden hover:shadow-md transition">
              {event.is_featured && (
                <div className="bg-yellow-400 text-yellow-900 text-xs font-semibold px-3 py-1 text-center">
                  ⭐ FEATURED
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-2 py-1 text-xs font-semibold rounded capitalize ${
                    event.status === 'upcoming' ? 'bg-blue-100 text-blue-800' :
                    event.status === 'ongoing' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {event.status}
                  </span>
                  <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded capitalize">
                    {event.category.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{event.title}</h3>
                <p className="text-sm text-gray-600 mb-1">📍 {event.venue_name || 'Online'}</p>
                <p className="text-sm text-gray-600 mb-1">👤 {event.organizer_name}</p>
                <p className="text-sm text-gray-600 mb-4">
                  📅 {new Date(event.start_date).toLocaleDateString('en-IN', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                  })}
                </p>

                <div className="flex gap-2">
                  <Link
                    href={`/admin/events/edit?id=${event.id}`}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded hover:bg-blue-100 transition text-center"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => toggleFeatured(event.id, event.is_featured)}
                    className="px-3 py-2 bg-yellow-50 text-yellow-700 text-sm font-medium rounded hover:bg-yellow-100 transition"
                  >
                    ⭐
                  </button>
                  <button
                    onClick={() => deleteEvent(event.id)}
                    className="px-3 py-2 bg-red-50 text-red-700 text-sm font-medium rounded hover:bg-red-100 transition"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
