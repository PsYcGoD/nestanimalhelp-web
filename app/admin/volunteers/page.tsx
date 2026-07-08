'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/supabase/auth';

interface Volunteer {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  verification_status: string;
  skills: string[];
  availability_type: string;
  has_vehicle: boolean;
  created_at: string;
}

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');

  useEffect(() => {
    loadVolunteers();
  }, [filter]);

  async function loadVolunteers() {
    setLoading(true);
    let query = supabase
      .from('volunteers')
      .select('*')
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('verification_status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading volunteers:', error);
    } else {
      setVolunteers(data || []);
    }
    setLoading(false);
  }

  async function updateVerification(id: string, status: 'verified' | 'rejected') {
    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase
      .from('volunteers')
      .update({
        verification_status: status,
        verified_at: status === 'verified' ? new Date().toISOString() : null,
        verified_by: user.id,
      })
      .eq('id', id);

    if (!error) {
      loadVolunteers();
    }
  }

  const stats = {
    total: volunteers.length,
    pending: volunteers.filter(v => v.verification_status === 'pending').length,
    verified: volunteers.filter(v => v.verification_status === 'verified').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Volunteers</h2>
        <p className="text-gray-600 mt-1">Manage volunteer applications and assignments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-sm text-gray-600">Total</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-700">Pending</p>
          <p className="text-2xl font-bold text-yellow-900">{stats.pending}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-700">Verified</p>
          <p className="text-2xl font-bold text-green-900">{stats.verified}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'pending', 'verified', 'rejected'] as const).map((f) => (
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

      {/* Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : volunteers.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No volunteers found</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skills</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {volunteers.map((vol) => (
                <tr key={vol.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{vol.full_name}</td>
                  <td className="px-6 py-4 text-sm">
                    <div>{vol.email}</div>
                    <div className="text-gray-500">{vol.phone}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{vol.city}</td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex flex-wrap gap-1">
                      {vol.skills?.slice(0, 3).map((skill) => (
                        <span key={skill} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                      {vol.has_vehicle && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">🚗 Vehicle</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        vol.verification_status === 'verified'
                          ? 'bg-green-100 text-green-800'
                          : vol.verification_status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {vol.verification_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {vol.verification_status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateVerification(vol.id, 'verified')}
                          className="text-green-600 hover:text-green-700 font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateVerification(vol.id, 'rejected')}
                          className="text-red-600 hover:text-red-700 font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}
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
