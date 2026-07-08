'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

interface Report {
  id: string;
  listing_id: string;
  issue_type: string;
  description: string;
  reporter_email: string;
  status: string;
  created_at: string;
  organisation: {
    name: string;
  };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved' | 'dismissed'>('pending');

  useEffect(() => {
    loadReports();
  }, [filter]);

  async function loadReports() {
    setLoading(true);
    let query = supabase
      .from('listing_reports')
      .select(`
        *,
        organisation:organisations(name)
      `)
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading reports:', error);
    } else {
      setReports(data || []);
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: 'resolved' | 'dismissed') {
    const { error } = await supabase
      .from('listing_reports')
      .update({ 
        status,
        resolved_at: new Date().toISOString()
      })
      .eq('id', id);

    if (!error) loadReports();
  }

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">User Reports</h2>
        <p className="text-gray-600 mt-1">Review and moderate user-submitted reports</p>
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
          <p className="text-sm text-green-700">Resolved</p>
          <p className="text-2xl font-bold text-green-900">{stats.resolved}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(['all', 'pending', 'resolved', 'dismissed'] as const).map((f) => (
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

      {/* Reports List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
            No reports found
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="bg-white rounded-lg border p-6 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {report.organisation.name}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      report.issue_type === 'wrong_info' ? 'bg-blue-100 text-blue-800' :
                      report.issue_type === 'closed' ? 'bg-red-100 text-red-800' :
                      report.issue_type === 'wrong_phone' ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {report.issue_type.replace('_', ' ')}
                    </span>
                    <span>•</span>
                    <span>Reported by: {report.reporter_email || 'Anonymous'}</span>
                    <span>•</span>
                    <span>{new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    report.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : report.status === 'resolved'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {report.status}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Description:</p>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">{report.description}</p>
              </div>

              {report.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(report.id, 'resolved')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                  >
                    Mark as Resolved
                  </button>
                  <button
                    onClick={() => updateStatus(report.id, 'dismissed')}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition text-sm font-medium"
                  >
                    Dismiss
                  </button>
                  <a
                    href={`/admin/organizations/edit?id=${report.listing_id}`}
                    className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition text-sm font-medium"
                  >
                    View Organization
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
