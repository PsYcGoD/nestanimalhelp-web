'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { getCurrentUser } from '@/lib/supabase/auth';

interface AdminRequest {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  organization: string;
  requested_role: string;
  reason: string;
  experience: string;
  status: string;
  created_at: string;
}

export default function SettingsPage() {
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    loadRequests();
  }, [filter]);

  async function loadRequests() {
    setLoading(true);
    let query = supabase
      .from('admin_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading requests:', error);
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  }

  async function approveRequest(requestId: string) {
    const user = await getCurrentUser();
    if (!user) return;

    try {
      const { error } = await supabase.rpc('approve_admin_request', {
        p_request_id: requestId,
        p_admin_id: user.id,
      });

      if (error) throw error;

      alert('Admin request approved! User can now access admin panel.');
      loadRequests();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      alert('Error approving request: ' + message);
    }
  }

  async function rejectRequest(requestId: string) {
    const reason = prompt('Reason for rejection (optional):');
    const user = await getCurrentUser();
    if (!user) return;

    try {
      const { error } = await supabase.rpc('reject_admin_request', {
        p_request_id: requestId,
        p_admin_id: user.id,
        p_reason: reason || 'No reason provided',
      });

      if (error) throw error;

      alert('Admin request rejected.');
      loadRequests();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      alert('Error rejecting request: ' + message);
    }
  }

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Admin Settings</h2>
        <p className="text-gray-600 mt-1">Manage admin access requests and system settings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <p className="text-sm text-gray-600">Total Requests</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-700">Pending</p>
          <p className="text-2xl font-bold text-yellow-900">{stats.pending}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <p className="text-sm text-green-700">Approved</p>
          <p className="text-2xl font-bold text-green-900">{stats.approved}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <p className="text-sm text-red-700">Rejected</p>
          <p className="text-2xl font-bold text-red-900">{stats.rejected}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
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

      {/* Requests List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
            No admin requests found
          </div>
        ) : (
          requests.map((request) => (
            <div key={request.id} className="bg-white rounded-lg border p-6 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{request.full_name}</h3>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <span>{request.email}</span>
                    {request.phone && (
                      <>
                        <span>•</span>
                        <span>{request.phone}</span>
                      </>
                    )}
                    <span>•</span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-semibold capitalize">
                      {request.requested_role.replace('_', ' ')}
                    </span>
                  </div>
                  {request.organization && (
                    <p className="text-sm text-gray-600 mt-1">🏢 {request.organization}</p>
                  )}
                </div>
                <span
                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    request.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : request.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {request.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Experience:</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{request.experience}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Reason:</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{request.reason}</p>
                </div>
              </div>

              <div className="text-xs text-gray-500 mb-4">
                Applied on {new Date(request.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>

              {request.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => approveRequest(request.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                  >
                    ✓ Approve & Grant Access
                  </button>
                  <button
                    onClick={() => rejectRequest(request.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                  >
                    ✗ Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
