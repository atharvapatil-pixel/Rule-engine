import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ExternalLink, CheckCircle, XCircle } from 'lucide-react';
import { mockRequestService } from '@/lib/mockAuth';
import { toast } from 'sonner';

export const ApprovalsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const data = await mockRequestService.getAssignedRequests();
      setRequests(data);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (action) => {
    if (!decisionReason.trim()) {
      toast.error('Please provide a reason for your decision');
      return;
    }

    setProcessing(true);
    try {
      await mockRequestService.makeDecision(selectedRequest.id, action, decisionReason);
      toast.success(`Request ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
      setSelectedRequest(null);
      setDecisionReason('');
      loadRequests();
    } catch (error) {
      toast.error('Failed to process decision');
    } finally {
      setProcessing(false);
    }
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
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Approval Queue</h1>
        <p className="text-slate-600">Review and process pending requests from your team</p>
      </div>

      <Card className="border-slate-200 shadow-lg">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle>Pending Approvals</CardTitle>
          <CardDescription>{requests.length} requests awaiting your review</CardDescription>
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
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Proof</th>
                  <th className="px-6 py-3 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                      No pending requests. All caught up! 🎉
                    </td>
                  </tr>
                ) : (
                  requests.map((request) => (
                    <tr
                      key={request.id}
                      className="hover:bg-slate-50 transition-colors"
                      data-testid={`approval-row-${request.id}`}
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">{request.employee_name}</td>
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
                            onClick={() => setSelectedRequest({ ...request, action: 'approve' })}
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            data-testid={`approve-btn-${request.id}`}
                          >
                            <CheckCircle size={16} className="mr-1" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedRequest({ ...request, action: 'reject' })}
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
              {selectedRequest?.action === 'approve' ? 'Approve Request' : 'Reject Request'}
            </DialogTitle>
            <DialogDescription>
              {selectedRequest?.employee_name} - {selectedRequest?.type} request for{' '}
              {selectedRequest?.type === 'expense'
                ? `₹${selectedRequest?.value.toLocaleString()}`
                : selectedRequest?.type === 'leave'
                ? `${selectedRequest?.value} days`
                : `${selectedRequest?.value}%`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for {selectedRequest?.action === 'approve' ? 'approval' : 'rejection'} *</label>
              <Textarea
                data-testid="decision-reason-input"
                placeholder="Provide a detailed reason..."
                value={decisionReason}
                onChange={(e) => setDecisionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)} data-testid="cancel-decision-btn">
              Cancel
            </Button>
            <Button
              onClick={() => handleDecision(selectedRequest?.action)}
              disabled={processing}
              className={selectedRequest?.action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              data-testid="confirm-decision-btn"
            >
              {processing ? 'Processing...' : selectedRequest?.action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
