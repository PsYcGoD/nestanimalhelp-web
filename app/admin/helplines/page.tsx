'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

interface Helpline {
  id: string;
  name: string;
  phone: string;
  type: string;
  country_code: string;
  region: string | null;
  city: string | null;
  is_24x7: boolean;
  is_active: boolean;
}

export default function HelplinesPage() {
  const [helplines, setHelplines] = useState<Helpline[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'emergency' | 'general' | 'wildlife' | 'cruelty_report'>('all');

  useEffect(() => {
    loadHelplines();
  }, [filterType]);

  async function loadHelplines() {
    setLoading(true);
    let query = supabase
      .from('helplines')
      .select('*')
      .order('country_code')
      .order('region')
      .order('city');

    if (filterType !== 'all') {
      query = query.eq('type', filterType);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading helplines:', error);
    } else {
      setHelplines(data || []);
    }
    setLoading(false);
  }

  async function toggleActive(id: string, current: boolean) {
    const { error } = await supabase
      .from('helplines')
      .update({ is_active: !current })
      .eq('id', id);

    if (!error) loadHelplines();
  }

  async function deleteHelpline(id: string) {
    if (!confirm('Are you sure you want to delete this helpline?')) return;

    const { error } = await supabase
      .from('helplines')
      .delete()
      .eq('id', id);

    if (!error) loadHelplines();
  }

  const getLocation = (helpline: Helpline) => {
    if (helpline.city) return helpline.city;
    if (helpline.region) return helpline.region;
    return helpline.country_code.toUpperCase() + ' (National)';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Emergency Helplines</h2>
          <p className="text-gray-600 mt-1">Manage emergency contact numbers by location</p>
        </div>
        <Link
          href="/admin/helplines/create"
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          + Add Helpline
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'emergency', 'general', 'wildlife', 'cruelty_report'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilterType(f)}
            className={`px-4 py-2 rounded-lg capitalize transition ${
              filterType === f
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Helplines Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : helplines.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No helplines found. <Link href="/admin/helplines/create" className="text-green-600 hover:underline">Add your first helpline</Link>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Availability</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {helplines.map((helpline) => (
                <tr key={helpline.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{helpline.name}</td>
                  <td className="px-6 py-4 text-sm">
                    <a href={`tel:${helpline.phone}`} className="text-green-600 hover:text-green-700 font-mono">
                      {helpline.phone}
                    </a>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 text-xs font-semibold rounded capitalize ${
                      helpline.type === 'emergency' ? 'bg-red-100 text-red-800' :
                      helpline.type === 'wildlife' ? 'bg-green-100 text-green-800' :
                      helpline.type === 'cruelty_report' ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {helpline.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{getLocation(helpline)}</td>
                  <td className="px-6 py-4 text-sm">
                    {helpline.is_24x7 ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                        24/7
                      </span>
                    ) : (
                      <span className="text-gray-600">Limited Hours</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        helpline.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {helpline.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    <Link href={`/admin/helplines/edit?id=${helpline.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
                      Edit
                    </Link>
                    <button
                      onClick={() => toggleActive(helpline.id, helpline.is_active)}
                      className="text-green-600 hover:text-green-700 font-medium"
                    >
                      {helpline.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => deleteHelpline(helpline.id)}
                      className="text-red-600 hover:text-red-700 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
