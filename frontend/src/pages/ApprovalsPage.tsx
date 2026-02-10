import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ExternalLink, CheckCircle, XCircle, Search, Filter, ArrowUpDown, Flame } from 'lucide-react';
import { approvalService } from '@/services/approvalService';
import { toast } from 'sonner';

import { Request } from '@/types';

export const ApprovalsPage = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<(Request & { action: 'approved' | 'rejected' }) | null>(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const loadRequests = useCallback(async () => {
    try {
      if (user?.role) {
        const data = await approvalService.getAssignedRequests(user.role);
        setRequests(data);
      }
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleDecision = async (action: 'approved' | 'rejected') => {
    if (!selectedRequest) return;
    if (!decisionReason.trim()) {
      toast.error('Please provide a reason for your decision');
      return;
    }

    setProcessing(true);
    try {
      await approvalService.makeDecision(String(selectedRequest.id), action, decisionReason, user?.name || '');
      toast.success(`Request ${action === 'approved' ? 'approved' : 'rejected'} successfully`);
      setSelectedRequest(null);
      setDecisionReason('');
      loadRequests();
    } catch (error: any) {
      toast.error(error.error || 'Failed to process decision');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRequests = requests.filter(request => {
    const matchesSearch = (request.employee_name || '').toLowerCase().includes(searchQuery.toLowerCase());
    let matchesFilter = true;
    if (filterType === 'urgent') {
      matchesFilter = request.urgent === true;
    } else {
      matchesFilter = filterType === 'all' || request.type === filterType;
    }
    const isPending = request.status === 'pending';
    return matchesSearch && matchesFilter && isPending;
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
      <div className="mb-4">
        <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">
          {user?.role === 'admin' ? 'Manager Requests' : 'Approval Queue'}
        </h1>
        <p className="text-xs font-medium text-slate-500">
          {user?.role === 'manager'
            ? `Reviewing requests from all employees`
            : user?.role === 'admin'
              ? 'Review and process pending requests from managers'
              : 'Review and process pending requests from your team'}
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between items-center">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search employees..."
            className="pl-9 h-10 bg-white border-slate-200"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="urgent" className="text-red-500 font-medium">Urgent Only</SelectItem>
              <SelectItem value="leave">Leave</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="discount">Discount</SelectItem>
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
              <SelectItem value="value-high">Value: High-Low</SelectItem>
              <SelectItem value="value-low">Value: Low-High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-slate-200 shadow-lg">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>{filteredRequests.length} requests awaiting your review</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="approvals-table">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Employee</th>
                  <th className="px-6 py-3 text-left font-semibold">Type</th>
                  <th className="px-6 py-3 text-left font-semibold">Value</th>
                  <th className="px-6 py-3 text-left font-semibold">Reason</th>
                  <th className="px-6 py-3 text-left font-semibold whitespace-nowrap">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Proof</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                      {requests.length === 0 ? "No pending requests. All caught up! 🎉" : "No matching requests found."}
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
                      data-testid={`approval-row-${request.id}`}
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          {request.employee_name}
                          {request.urgent === true && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 animate-pulse" title="Urgent Request">
                              <Flame className="h-3 w-3 text-red-600" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">{getTypeBadge(request.type)}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {request.type === 'expense'
                          ? `₹${request.value.toLocaleString()}`
                          : request.type === 'leave'
                            ? `${Math.round(Number(request.value))} days`
                            : `${request.value}%`}
                      </td>
                      <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{request.reason}</td>
                      <td className="px-6 py-4 text-slate-600 text-sm whitespace-nowrap">{request.date}</td>
                      <td className="px-6 py-4">
                        {request.proof_url ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(request.proof_url, '_blank')}
                            data-testid={`view-proof-${request.id}`}
                          >
                            <ExternalLink size={16} className="mr-1" />
                            View
                          </Button>
                        ) : (
                          <span className="text-slate-400 text-sm">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedRequest({ ...request, action: 'approved' })}
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            data-testid={`approve-btn-${request.id}`}
                          >
                            <CheckCircle size={16} className="mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedRequest({ ...request, action: 'rejected' })}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            data-testid={`reject-btn-${request.id}`}
                          >
                            <XCircle size={16} className="mr-1" />
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Decision Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent data-testid="decision-dialog">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedRequest?.action === 'approved' ? 'Approve Request' : 'Reject Request'}
            </DialogTitle>
            <DialogDescription>
              {selectedRequest?.employee_name} - {selectedRequest?.type} request for{' '}
              {selectedRequest?.type === 'expense'
                ? `₹${selectedRequest?.value.toLocaleString()}`
                : selectedRequest?.type === 'leave'
                  ? `${Math.round(Number(selectedRequest?.value))} days`
                  : `${selectedRequest?.value}%`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium">Reason for {selectedRequest?.action === 'approved' ? 'approval' : 'rejection'} *</label>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${decisionReason.length >= 500 ? 'text-red-500' : 'text-slate-400'}`}>
                  {decisionReason.length}/500
                </span>
              </div>
              <Textarea
                data-testid="decision-reason-input"
                placeholder="Provide a detailed reason..."
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                rows={4}
                maxLength={500}
                className={decisionReason.length >= 500 ? 'border-red-200 focus-visible:ring-red-500' : ''}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)} data-testid="cancel-decision-btn">
              Cancel
            </Button>
            <Button
              onClick={() => selectedRequest && selectedRequest.action && handleDecision(selectedRequest.action)}
              disabled={processing}
              className={selectedRequest?.action === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              data-testid="confirm-decision-btn"
            >
              {processing ? 'Processing...' : selectedRequest?.action === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
