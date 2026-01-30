import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, DollarSign, TrendingDown, Info, Upload } from 'lucide-react';
import { mockRequestService } from '@/lib/mockAuth';
import { toast } from 'sonner';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [requestType, setRequestType] = useState('');
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const gradeRules = {
    1: { maxExpense: 10000, maxLeave: 30 },
    2: { maxExpense: 25000, maxLeave: 36 },
    3: { maxExpense: 50000, maxLeave: 45 }
  };

  const getMaxLimit = () => {
    if (!user.grade || !requestType) return null;
    const rule = gradeRules[user.grade];
    if (requestType === 'expense') return rule.maxExpense;
    if (requestType === 'leave') return rule.maxLeave;
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Validation
      if (requestType === 'expense' && !proofFile) {
        toast.error('Proof document is required for expense requests');
        setSubmitting(false);
        return;
      }

      const maxLimit = getMaxLimit();
      if (maxLimit && parseFloat(value) > maxLimit) {
        toast.warning(`This exceeds your Grade ${user.grade} limit and will be sent to manager for approval`);
      }

      const requestData = {
        type: requestType,
        value: parseFloat(value),
        reason,
        urgent: requestType === 'leave' ? urgent : false,
        proof_url: proofFile ? URL.createObjectURL(proofFile) : null
      };

      const response = await mockRequestService.createRequest(requestData, user);
      
      // Show success toast with decision reason
      toast.success(response.decision_reason || 'Request submitted successfully', {
        description: `Status: ${response.status}`,
        duration: 5000
      });

      // Reset form
      setRequestType('');
      setValue('');
      setReason('');
      setUrgent(false);
      setProofFile(null);
    } catch (error) {
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'leave':
        return <FileText className="h-5 w-5" />;
      case 'expense':
        return <DollarSign className="h-5 w-5" />;
      case 'discount':
        return <TrendingDown className="h-5 w-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">
          Welcome back, {user.name.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-600">
          {user.role === 'employee'
            ? `Submit your leave, expense, or discount requests. Your Grade ${user.grade} limits apply.`
            : user.role === 'manager'
            ? 'Review and approve pending requests from your team.'
            : 'Access global reports and manage approval rules.'}
        </p>
      </div>

      {/* Stats Cards */}
      {user.role === 'employee' && user.grade && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Max Expense Limit</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ₹{gradeRules[user.grade].maxExpense.toLocaleString()}
              </div>
              <p className="text-xs text-slate-500 mt-1">Grade {user.grade} limit</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Max Leave Days</CardTitle>
              <FileText className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{gradeRules[user.grade].maxLeave}</div>
              <p className="text-xs text-slate-500 mt-1">Annual limit</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Your Grade</CardTitle>
              <Info className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">Grade {user.grade}</div>
              <p className="text-xs text-slate-500 mt-1">Employee level</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Request Form for Employees */}
      {user.role === 'employee' && (
        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-2xl">Submit New Request</CardTitle>
            <CardDescription>
              Choose the type of request and fill in the required details
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="request-type">Request Type *</Label>
                  <Select value={requestType} onValueChange={setRequestType} required>
                    <SelectTrigger id="request-type" data-testid="request-type-select">
                      <SelectValue placeholder="Select request type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="leave" data-testid="request-type-leave">Leave Request</SelectItem>
                      <SelectItem value="expense" data-testid="request-type-expense">Expense Claim</SelectItem>
                      <SelectItem value="discount" data-testid="request-type-discount">Discount Approval</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="value">
                    {requestType === 'leave' ? 'Number of Days' : requestType === 'expense' ? 'Amount (₹)' : 'Discount (%)'} *
                  </Label>
                  <Input
                    id="value"
                    data-testid="request-value-input"
                    type="number"
                    placeholder={requestType === 'leave' ? 'e.g., 5' : requestType === 'expense' ? 'e.g., 5000' : 'e.g., 10'}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    required
                    min="0"
                    step={requestType === 'expense' ? '0.01' : '1'}
                  />
                  {getMaxLimit() && (
                    <p className="text-xs text-slate-500">
                      Your limit: {requestType === 'expense' ? `₹${getMaxLimit().toLocaleString()}` : `${getMaxLimit()} days`}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason *</Label>
                <Textarea
                  id="reason"
                  data-testid="request-reason-input"
                  placeholder="Provide a detailed reason for your request"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  rows={3}
                />
              </div>

              {requestType === 'leave' && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="urgent"
                    data-testid="urgent-checkbox"
                    checked={urgent}
                    onCheckedChange={setUrgent}
                  />
                  <Label htmlFor="urgent" className="text-sm font-normal cursor-pointer">
                    Mark as urgent
                  </Label>
                </div>
              )}

              {requestType === 'expense' && (
                <div className="space-y-2">
                  <Label htmlFor="proof">Proof Document *</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="proof"
                      data-testid="proof-file-input"
                      type="file"
                      onChange={(e) => setProofFile(e.target.files[0])}
                      required
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
                    />
                  </div>
                  {proofFile && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <Upload size={14} /> {proofFile.name} selected
                    </p>
                  )}
                </div>
              )}

              {requestType && value && parseFloat(value) > (getMaxLimit() || Infinity) && (
                <Alert className="bg-amber-50 border-amber-200">
                  <Info className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    This request exceeds your Grade {user.grade} auto-approval limit and will be assigned to a manager for review.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                data-testid="submit-request-btn"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Info for other roles */}
      {user.role === 'manager' && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-8 text-center">
            <CheckSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Approval Queue</h3>
            <p className="text-slate-600 mb-4">
              Navigate to "Approval Queue" to review and process pending requests.
            </p>
          </CardContent>
        </Card>
      )}

      {user.role === 'admin' && (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-8 text-center">
            <BarChart3 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Admin Dashboard</h3>
            <p className="text-slate-600 mb-4">
              Access reports and manage approval rules from the navigation menu.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

import { CheckSquare, BarChart3 } from 'lucide-react';
