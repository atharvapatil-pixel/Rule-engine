import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '@/services/adminService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RefreshCw, Search, Filter, ArrowUpDown, FileText, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface RequestsTabProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    filterStatus: string;
    setFilterStatus: (val: string) => void;
    filterType: string;
    setFilterType: (val: string) => void;
    sortBy: string;
    setSortBy: (val: string) => void;
}

export const RequestsTab: React.FC<RequestsTabProps> = ({
    searchQuery, setSearchQuery,
    filterStatus, setFilterStatus,
    filterType, setFilterType,
    sortBy, setSortBy
}) => {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [auditRequest, setAuditRequest] = useState<any>(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const data = await adminService.getAllRequests();
            setRequests(data);
        } catch (error) {
            toast.error('Failed to fetch requests');
        } finally {
            setLoading(false);
        }
    };

    const filteredAndSortedRequests = useMemo(() => {
        return requests
            .filter((req: any) => {
                const searchLower = searchQuery.toLowerCase();
                const matchesSearch = String(req.id).includes(searchQuery) ||
                    req.employee_name.toLowerCase().includes(searchLower);
                const matchesStatus = filterStatus === 'all' || req.status === filterStatus;
                const matchesType = filterType === 'all' || req.type === filterType;
                return matchesSearch && matchesStatus && matchesType;
            })
            .sort((a, b) => {
                if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
                if (sortBy === 'amount_high') return b.value - a.value;
                if (sortBy === 'amount_low') return a.value - b.value;
                return 0;
            });
    }, [requests, searchQuery, filterStatus, filterType, sortBy]);

    if (loading) {
        return (
            <div className="flex h-[40vh] items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-24">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search ID or Employee..."
                        className="pl-9 h-10 bg-white border-slate-200"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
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
                            <SelectItem value="auto-approved">Auto Approved</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="leave">Leave</SelectItem>
                            <SelectItem value="expense">Expense</SelectItem>
                            <SelectItem value="discount">Discount</SelectItem>
                            <SelectItem value="access">Access</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                            <ArrowUpDown className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Sort" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="date">Newest First</SelectItem>
                            <SelectItem value="amount_high">Highest Value</SelectItem>
                            <SelectItem value="amount_low">Lowest Value</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/80 border-b border-slate-200 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-lg font-black tracking-tight">Global Request Audit</CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-500">Monitor and inspect all system transactions.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-100/50">
                                <TableRow className="hover:bg-transparent border-slate-200">
                                    <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">ID / Date</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Employee</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Request Details</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Decision</TableHead>
                                    <TableHead className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Audit</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredAndSortedRequests.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="py-8 text-center text-slate-500">
                                            No requests match your filters.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredAndSortedRequests.map((req) => (
                                        <TableRow key={req.id} className="hover:bg-slate-50/50 border-slate-200 transition-colors">
                                            <TableCell className="py-5 px-6">
                                                <div className="flex flex-col">
                                                    <span className="font-mono text-[10px] font-bold text-slate-400">#{String(req.id).slice(-6).toUpperCase()}</span>
                                                    <p className="text-[10px] font-medium text-slate-500">{new Date(req.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <p className="font-bold text-slate-900 text-sm">{req.employee_name}</p>
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">GR {req.employee_grade}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="font-bold uppercase text-[9px] min-w-[60px] justify-center tracking-wider bg-white">
                                                            {req.type}
                                                        </Badge>
                                                        <span className="font-black text-slate-900 text-sm">
                                                            {req.type === 'leave'
                                                                ? `${Math.round(Number(req.value))} Days`
                                                                : req.type === 'access'
                                                                    ? 'N/A'
                                                                    : `₹${req.value.toLocaleString()}`
                                                            }
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 truncate max-w-[200px]" title={req.reason}>
                                                        {req.reason}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    className={`font-bold capitalize shadow-none px-2.5 py-1 ${req.status === 'approved' || req.status === 'auto-approved'
                                                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                        : req.status === 'rejected'
                                                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                                        }`}
                                                >
                                                    {req.status}
                                                </Badge>
                                                {req.status === 'auto-approved' && (
                                                    <div className="flex items-center gap-1 mt-1.5 text-[9px] font-bold text-emerald-600">
                                                        <CheckCircle className="h-3 w-3" />
                                                        <span>SYSTEM</span>
                                                    </div>
                                                )}
                                                {(req.status === 'approved' || req.status === 'rejected') && req.manager_name && (
                                                    <div className="flex items-center gap-1 mt-1.5 text-[9px] font-medium text-slate-400">
                                                        <Clock className="h-3 w-3" />
                                                        <span>By: {req.manager_name}</span>
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right py-5 px-6">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900"
                                                    onClick={() => setAuditRequest(req)}
                                                >
                                                    <FileText className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Audit Modal */}
            <Dialog open={!!auditRequest} onOpenChange={(open) => !open && setAuditRequest(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Audit Log Details</DialogTitle>
                        <DialogDescription>Full transaction history for Request #{auditRequest ? String(auditRequest.id).slice(-6).toUpperCase() : ''}</DialogDescription>
                    </DialogHeader>
                    {auditRequest && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Requester</p>
                                    <p className="font-medium text-slate-900 mt-1">{auditRequest.employee_name}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Date</p>
                                    <p className="font-medium text-slate-900 mt-1">{auditRequest.date}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Request Type</p>
                                    <Badge variant="outline" className="mt-1">{auditRequest.type}</Badge>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Value</p>
                                    <p className="font-black text-slate-900 mt-1">
                                        {auditRequest.type === 'leave'
                                            ? `${Math.round(Number(auditRequest.value))} Days`
                                            : `₹${auditRequest.value.toLocaleString()}`}
                                    </p>
                                </div>
                                <div className="col-span-1">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Approved By</p>
                                    <p className="font-medium text-slate-900 mt-1 capitalize">{auditRequest.manager_name || 'SYSTEM'}</p>
                                </div>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Reason</p>
                                <p className="text-sm text-slate-700 italic">"{auditRequest.reason}"</p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};
