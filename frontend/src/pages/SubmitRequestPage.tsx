import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Info, FilePlus } from 'lucide-react';
import { requestService } from '@/services/requestService';
import { useRules } from '@/context/RuleContext';
import { toast } from 'sonner';
import { Request } from '@/types';

export const SubmitRequestPage = () => {
    const { user } = useAuth();
    const { getLimit, isWithinLimit } = useRules();
    const [requestType, setRequestType] = useState('');
    const [value, setValue] = useState('');
    const [reason, setReason] = useState('');
    const [urgent, setUrgent] = useState(false);
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [myRequests, setMyRequests] = useState<Request[]>([]);
    const [historyLoading, setHistoryLoading] = useState(true);

    const loadHistory = React.useCallback(async () => {
        try {
            const data = await requestService.getMyRequests(user?.username);
            setMyRequests(data);
        } catch (err) {
            console.error("Failed to load request history", err);
        } finally {
            setHistoryLoading(false);
        }
    }, [user?.username]);

    useEffect(() => {
        loadHistory();
    }, [loadHistory]);

    const totalLimit = user && user.grade ? getLimit(user.role, user.grade, requestType) : null;

    const utilized = myRequests
        .filter(r => r.type === requestType && r.status === 'approved')
        .reduce((sum, r) => sum + (Number(r.value) || 0), 0);

    // Static Discounts: Availability doesn't decrease with use
    const availableBalance = requestType === 'discount'
        ? totalLimit
        : (totalLimit !== null ? Math.max(0, totalLimit - utilized) : null);

    const isExceedingAvailable = requestType && value && availableBalance !== null && parseFloat(value) > availableBalance;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            if (requestType === 'expense' && !proofFile) {
                toast.error('Proof document is required for expense requests');
                setSubmitting(false);
                return;
            }

            const formData = new FormData();
            formData.append('request_type', requestType);
            formData.append('value', value);
            formData.append('reason', reason);
            formData.append('urgent', String(urgent));
            if (proofFile) {
                formData.append('proof', proofFile);
            }

            const response = await requestService.createRequest(formData, user);
            await loadHistory();

            // Backend statuses are: approved (0), rejected (1), assigned (2)
            // The service might be returning strings or numbers depending on mapping
            const statusStr = String(response.status || '').toLowerCase();
            const isAssigned = statusStr === 'assigned' || statusStr === 'pending' || response.status === 2;

            if (isAssigned) {
                const reviewer = user?.role === 'manager' ? 'Admin' : 'Manager';
                toast.warning('Request Pending Review', {
                    description: `Assigned to ${reviewer} for further evaluation.`,
                    duration: 6000
                });
            } else {
                toast.success(response.decision_reason || 'Request submitted successfully', {
                    description: `Status: ${response.status}`,
                    duration: 5000
                });
            }

            setRequestType('');
            setValue('');
            setReason('');
            setUrgent(false);
            setProofFile(null);
        } catch (error: any) {
            toast.error(error.detail || 'Failed to submit request. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (!user) return null;

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                    <FilePlus className="h-9 w-9 text-slate-700" />
                    Submit New Request
                </h1>
                <p className="text-slate-600">
                    {user.role === 'employee'
                        ? `Choose the type of request and fill in the required details. Your grade-specific limits apply.`
                        : 'Managers can submit requests for administrative review by the Administrator.'}
                </p>
            </div>

            <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                    <CardTitle>Request Details</CardTitle>
                    <CardDescription>
                        Provide all necessary information for processing your request
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="request-type">Request Type *</Label>
                                <Select value={requestType} onValueChange={(v) => {
                                    setRequestType(v);
                                    setValue(''); // Clear value on type change
                                }} required>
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
                                {user.role === 'employee' && availableBalance !== null && (
                                    <div className="flex justify-between items-center mt-1">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            {requestType === 'discount' ? 'MAX ALLOWED' : 'Available'}: {requestType === 'expense' ? `₹${availableBalance.toLocaleString()}` : `${availableBalance} ${requestType === 'leave' ? 'Days' : '%'}`}
                                        </p>
                                        <p className="text-[10px] font-medium text-slate-400">
                                            Total: {requestType === 'expense' ? `₹${totalLimit?.toLocaleString()}` : `${totalLimit}`}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <Label htmlFor="reason">Reason *</Label>
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${reason.length >= 500 ? 'text-red-500' : 'text-slate-400'}`}>
                                    {reason.length}/500
                                </span>
                            </div>
                            <Textarea
                                id="reason"
                                data-testid="request-reason-input"
                                placeholder="Provide a detailed reason for your request"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                required
                                rows={4}
                                maxLength={500}
                                className={reason.length >= 500 ? 'border-red-200 focus-visible:ring-red-500' : ''}
                            />
                        </div>

                        {requestType === 'expense' && (
                            <div className="space-y-2">
                                <Label htmlFor="proof">Proof Document *</Label>
                                <div className="relative">
                                    <Input
                                        id="proof"
                                        data-testid="proof-file-input"
                                        type="file"
                                        onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                                        required
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="h-12 py-2 file:mr-4 file:py-1 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer bg-slate-50 border-slate-200 w-full"
                                    />
                                </div>
                                {proofFile && (
                                    <p className="text-xs text-green-600 flex items-center gap-1">
                                        <Upload size={14} /> {proofFile.name} selected
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="urgent"
                                data-testid="urgent-checkbox"
                                checked={urgent}
                                onCheckedChange={(checked) => setUrgent(checked === true)}
                            />
                            <Label htmlFor="urgent" className="text-sm font-normal cursor-pointer">
                                Mark as urgent
                            </Label>
                        </div>

                        {user.role === 'employee' && isExceedingAvailable && (
                            <Alert className="bg-amber-50 border-amber-200 animate-in fade-in slide-in-from-left-2 duration-300">
                                <Info className="h-4 w-4 text-amber-600" />
                                <AlertDescription className="text-amber-800 font-medium">
                                    This request exceeds your **available {requestType} balance** and will be assigned to a manager for review.
                                </AlertDescription>
                            </Alert>
                        )}

                        <Button
                            type="submit"
                            data-testid="submit-request-btn"
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white h-12 text-lg"
                            disabled={submitting}
                        >
                            {submitting ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
