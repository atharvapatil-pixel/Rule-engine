import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { mockRequestService } from '@/lib/mockAuth';

export const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await mockRequestService.getMyRequests();
      setRequests(data);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200'
    };
    return (
      <Badge className={`${variants[status]} capitalize`} data-testid={`status-badge-${status}`}>
        {status}
      </Badge>
    );
  };

  const getTypeBadge = (type) => {
    const colors = {
      leave: 'bg-blue-100 text-blue-800',
      expense: 'bg-purple-100 text-purple-800',
      discount: 'bg-green-100 text-green-800'
    };
    return <Badge className={`${colors[type]} capitalize`}>{type}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">My Requests</h1>
        <p className="text-slate-600">View all your submitted requests and their current status</p>
      </div>

      <Card className="border-slate-200 shadow-lg">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle>Request History</CardTitle>
          <CardDescription>Total: {requests.length} requests</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="requests-table">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Type</th>
                  <th className="px-6 py-3 text-left font-semibold">Value</th>
                  <th className="px-6 py-3 text-left font-semibold">Reason</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Decision</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                      No requests found. Submit your first request from the dashboard.
                    </td>
                  </tr>
                ) : (
                  requests.map((request) => (
                    <tr
                      key={request.id}
                      className="hover:bg-slate-50 transition-colors"
                      data-testid={`request-row-${request.id}`}
                    >
                      <td className="px-6 py-4">{getTypeBadge(request.type)}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {request.type === 'expense'
                          ? `₹${request.value.toLocaleString()}`
                          : request.type === 'leave'
                          ? `${request.value} days`
                          : `${request.value}%`}
                      </td>
                      <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{request.reason}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm">{request.date}</td>
                      <td className="px-6 py-4">{getStatusBadge(request.status)}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs">
                        {request.decision_reason || '-'}
                      </td>
                      <td className="px-6 py-4">
                        {request.proof_url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            data-testid={`view-proof-${request.id}`}
                            onClick={() => window.open(request.proof_url, '_blank')}
                          >
                            <ExternalLink size={16} className="mr-1" />
                            View Proof
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
