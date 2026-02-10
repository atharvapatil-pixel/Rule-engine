import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Search, Filter, ArrowUpDown, Flame } from 'lucide-react';
import { requestService } from '@/services/requestService';
import { Request } from '@/types';

export const MyRequestsPage = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const loadRequests = useCallback(async () => {
    try {
      const data = await requestService.getMyRequests(user?.username);
      setRequests(data);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.username]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const getStatusBadge = (status: Request['status']) => {
    const variants: Record<string, string> = {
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

  const filteredRequests = requests.filter(request => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = (request.reason?.toLowerCase() || '').includes(searchLower) ||
      request.type.includes(searchLower);

    let matchesType = true;
    if (filterType === 'urgent') {
      matchesType = request.urgent === true;
    } else {
      matchesType = filterType === 'all' || request.type === filterType;
    }

    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  }).sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortOrder === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortOrder === 'value-high') return Number(b.value) - Number(a.value);
    if (sortOrder === 'value-low') return Number(a.value) - Number(b.value);
    return 0;
  });

  const getTypeBadge = (type: Request['type']) => {
    const colors: Record<string, string> = {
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

      <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between items-center">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search reason or type..."
            className="pl-9 h-10 bg-white border-slate-200"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="urgent" className="text-red-500 font-medium">Urgent Only</SelectItem>
              <SelectItem value="leave">Leave</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="discount">Discount</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortOrder} onValueChange={setSortOrder}>
            <SelectTrigger className="w-[160px] h-10 bg-white border-slate-200">
              <ArrowUpDown className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Date: Newest</SelectItem>
              <SelectItem value="oldest">Date: Oldest</SelectItem>
              <SelectItem value="value-high">Amount: High-Low</SelectItem>
              <SelectItem value="value-low">Amount: Low-High</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
                  <th className="px-6 py-3 text-left font-semibold whitespace-nowrap">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Decision</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                      {requests.length === 0 ? "No requests found. Submit your first request from the dashboard." : "No matching requests found."}
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map((request) => (
                    <tr
                      key={request.id}
                      className={`transition-colors border-l-4 ${request.urgent === true
                        ? 'bg-red-50/60 border-red-500 hover:bg-red-100/50'
                        : 'hover:bg-slate-50 border-transparent'
                        }`}
                      data-testid={`request-row-${request.id}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getTypeBadge(request.type)}
                          {request.urgent === true && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 animate-pulse" title="Urgent Request">
                              <Flame className="h-3 w-3 text-red-600" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-900">
                          {request.type === 'expense'
                            ? `₹${Number(request.value).toFixed(2)}`
                            : request.type === 'leave'
                              ? `${Math.round(Number(request.value))} days`
                              : `${request.value}%`}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{request.reason}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm whitespace-nowrap">{request.date}</td>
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
