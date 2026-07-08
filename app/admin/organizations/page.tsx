'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Link from 'next/link';

interface Organisation {
  id: string;
  name: string;
  type: string;
  city: string;
  verification_status: string;
  trust_score: number;
  is_active: boolean;
  created_at: string;
}

export default function OrganizationsPage() {
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadOrganisations();
  }, [filter]);

  async function loadOrganisations() {
    setLoading(true);
    let query = supabase
      .from('organisations')
      .select('id, name, type, city, verification_status, trust_score, is_active, created_at')
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('verification_status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading organizations:', error);
    } else {
      setOrganisations(data || []);
    }
    setLoading(false);
  }

  async function toggleActive(id: string, currentStatus: boolean) {
    const { error } = await supabase
      .from('organisations')
      .update({ is_active: !currentStatus })
      .eq('id', id);

    if (!error) {
      loadOrganisations();
    }
  }

  async function updateVerification(id: string, status: string) {
    const { error } = await supabase
      .from('organisations')
      .update({ 
        verification_status: status,
        verified_at: status === 'verified' ? new Date().toISOString() : null
      })
      .eq('id', id);

    if (!error) {
      loadOrganisations();
    }
  }

  const filteredOrgs = organisations.filter(org =>
    searchQuery === '' || 
    org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: organisations.length,
    pending: organisations.filter(o => o.verification_status === 'pending').length,
    verified: organisations.filter(o => o.verification_status === 'verified').length,
    rejected: organisations.filter(o => o.verification_status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Organizations</h2>
          <p className="text-gray-600 mt-1">Manage animal hospitals, clinics, NGOs, and shelters</p>
        </div>
        <Link
          href="/admin/organizations/create"
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          + Add Organization
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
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
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <p className="text-sm text-red-700">Rejected</p>
          <p className="text-2xl font-bold text-red-900">{stats.rejected}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-lg border space-y-4">
        <div className="flex items-center gap-4">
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
          <input
            type="text"
            placeholder="Search by name or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : filteredOrgs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No organizations found</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">City</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trust Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredOrgs.map((org) => (
                <tr key={org.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link href={`/admin/organizations/edit?id=${org.id}`} className="font-medium text-green-600 hover:text-green-700">
                      {org.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 capitalize">{org.type}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{org.city}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        org.verification_status === 'verified'
                          ? 'bg-green-100 text-green-800'
                          : org.verification_status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {org.verification_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{org.trust_score}/100</td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    {org.verification_status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateVerification(org.id, 'verified')}
                          className="text-green-600 hover:text-green-700 font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateVerification(org.id, 'rejected')}
                          className="text-red-600 hover:text-red-700 font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => toggleActive(org.id, org.is_active)}
                      className={`font-medium ${org.is_active ? 'text-gray-600' : 'text-green-600'}`}
                    >
                      {org.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <Link href={`/admin/organizations/edit?id=${org.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
                      Edit
                    </Link>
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
