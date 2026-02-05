import React, { useState, useEffect } from 'react';
import { adminService } from '@/services/adminService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Settings, Users, Shield, Zap, Save, RefreshCw, PenSquare, IndianRupee, Calendar, Award, UserCheck, Briefcase, Search, Filter, ArrowUpDown, Percent, Eye, FileText } from 'lucide-react';

export const AdminDashboardPage = () => {
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('adminActiveTab') || 'rules');
    const [users, setUsers] = useState<any[]>([])
    const [rules, setRules] = useState<any>(null)
    const [allRequests, setAllRequests] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [editingGrade, setEditingGrade] = useState<number | null>(null)
    const [editForm, setEditForm] = useState({ maxExpense: 0, maxLeave: 0, maxDiscount: 0 })
    const [searchQuery, setSearchQuery] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterGrade, setFilterGrade] = useState('all');
    const [sortBy, setSortBy] = useState('name');

    // Global Records Filtering & Sorting State
    const [requestSearch, setRequestSearch] = useState('');
    const [requestFilterStatus, setRequestFilterStatus] = useState('all');
    const [requestFilterType, setRequestFilterType] = useState('all');
    const [requestSortBy, setRequestSortBy] = useState('date');
    const [auditRequest, setAuditRequest] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersData, rulesData, requestsData] = await Promise.all([
                adminService.getUsers(),
                adminService.getRules(),
                adminService.getAllRequests()
            ]);
            setUsers(usersData);
            setRules(rulesData);
            setAllRequests(requestsData);
        } catch (error) {
            toast.error('Failed to fetch admin data');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (grade: number) => {
        setEditingGrade(grade);
        setEditForm({
            maxExpense: rules[`grade${grade}`].maxExpense,
            maxLeave: rules[`grade${grade}`].maxLeave,
            maxDiscount: rules[`grade${grade}`].maxDiscount || 0
        });
    };

    const handleSaveEdit = async () => {
        setSaving(true);
        try {
            const updatedRules = {
                ...rules,
                [`grade${editingGrade}`]: {
                    maxExpense: Number(editForm.maxExpense),
                    maxLeave: Number(editForm.maxLeave),
                    maxDiscount: Number(editForm.maxDiscount)
                }
            };
            await adminService.updateRules(updatedRules);
            setRules(updatedRules);
            setEditingGrade(null);
            toast.success('Protocol parameters updated successfully');
        } catch (error) {
            toast.error('Failed to update rules');
        } finally {
            setSaving(false);
        }
    };

    const updateManagerGrade = async (username: string, grade: string) => {
        try {
            await adminService.updateManagerGrade(username, parseInt(grade));
            toast.success(`Manager assigned to Grade ${grade} successfully`);
            fetchData(); // Refresh list
        } catch (error) {
            toast.error('Failed to update manager grade assignment');
        }
    };

    const filteredAndSortedUsers = users
        .filter((user: any) => {
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch = user.name.toLowerCase().includes(searchLower) ||
                user.username.toLowerCase().includes(searchLower);
            const matchesRole = filterRole === 'all' || user.role === filterRole;
            const matchesGrade = filterGrade === 'all' || user.grade === parseInt(filterGrade);
            return matchesSearch && matchesRole && matchesGrade;
        })
        .sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            if (sortBy === 'role') return a.role.localeCompare(b.role);
            if (sortBy === 'grade') return a.grade - b.grade;
            return 0;
        });

    const filteredAndSortedRequests = allRequests
        .filter(req => {
            const searchLower = requestSearch.toLowerCase();
            const matchesSearch = req.employee_name?.toLowerCase().includes(searchLower) ||
                req.id.toString().includes(searchLower);
            const matchesStatus = requestFilterStatus === 'all' || req.status === requestFilterStatus;
            const matchesType = requestFilterType === 'all' || req.type === requestFilterType;
            return matchesSearch && matchesStatus && matchesType;
        })
        .sort((a, b) => {
            if (requestSortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
            if (requestSortBy === 'value') return Number(b.value) - Number(a.value);
            if (requestSortBy === 'name') return a.employee_name.localeCompare(b.employee_name);
            return 0;
        });


    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <RefreshCw data-testid="loading-spinner" className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <>
            <div className="space-y-4 max-w-7xl mx-auto mt-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="mb-0">
                        <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Command Center</h1>
                        <p className="text-xs font-medium text-slate-500">Executive authentication and protocol management</p>
                    </div>

                </div>

                <Tabs defaultValue="rules" value={activeTab} className="space-y-6" onValueChange={(value) => {
                    setActiveTab(value);
                    localStorage.setItem('adminActiveTab', value);
                }}>
                    <TabsList className="bg-slate-100/50 p-1.5 border border-slate-200/50 backdrop-blur-sm self-start">
                        <TabsTrigger value="rules" className="gap-2 px-8 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-xl data-[state=active]:text-slate-900 font-black text-xs uppercase tracking-widest transition-all">
                            <Settings className="h-4 w-4" />
                            Smart Rules
                        </TabsTrigger>
                        <TabsTrigger value="users" className="gap-2 px-8 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-xl data-[state=active]:text-slate-900 font-black text-xs uppercase tracking-widest transition-all">
                            <Users className="h-4 w-4" />
                            Personnel Management
                        </TabsTrigger>
                        <TabsTrigger value="requests" className="gap-2 px-8 py-2.5 data-[state=active]:bg-white data-[state=active]:shadow-xl data-[state=active]:text-slate-900 font-black text-xs uppercase tracking-widest transition-all">
                            <FileText className="h-4 w-4" />
                            Global Records
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="rules" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="grid gap-6 md:grid-cols-3">
                            {[1, 2, 3].map((grade) => {
                                const gradeColors: { [key: number]: string } = {
                                    1: 'bg-blue-500 shadow-blue-500/30',
                                    2: 'bg-purple-500 shadow-purple-500/30',
                                    3: 'bg-emerald-500 shadow-emerald-500/30'
                                };

                                return (
                                    <Card key={grade} className="border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 group">
                                        <div className="p-6 space-y-6">
                                            <div className="flex items-start justify-between">
                                                <div className="flex gap-4">
                                                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${gradeColors[grade as keyof typeof gradeColors]}`}>
                                                        <Award className="h-6 w-6" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-lg font-black text-slate-900">Grade {grade}</h3>
                                                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Employee Level {grade}</p>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEditClick(grade)}
                                                    className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100 rounded-xl"
                                                >
                                                    <PenSquare className="h-4 w-4 text-slate-400" />
                                                </Button>
                                            </div>

                                            <div className="space-y-4 pt-2">
                                                <div>
                                                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                                        <IndianRupee className="h-3 w-3" />
                                                        Maximum Expense
                                                    </div>
                                                    <div className="text-3xl font-black text-slate-900 tracking-tight">
                                                        ₹{rules[`grade${grade}`]?.maxExpense.toLocaleString()}
                                                    </div>
                                                    <p className="text-[10px] font-medium text-slate-400 mt-1">Auto-approval limit</p>
                                                </div>

                                                <div className="w-full h-px bg-slate-100" />

                                                <div>
                                                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Maximum Leave Days
                                                    </div>
                                                    <div className="text-3xl font-black text-slate-900 tracking-tight">
                                                        {rules[`grade${grade}`]?.maxLeave} days
                                                    </div>
                                                    <p className="text-[10px] font-medium text-slate-400 mt-1">Annual leave limit</p>
                                                </div>

                                                <div className="w-full h-px bg-slate-100" />

                                                <div>
                                                    <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                                        <Percent className="h-3 w-3" />
                                                        Maximum Discount
                                                    </div>
                                                    <div className="text-3xl font-black text-slate-900 tracking-tight">
                                                        {rules[`grade${grade}`]?.maxDiscount || 0}%
                                                    </div>
                                                    <p className="text-[10px] font-medium text-slate-400 mt-1">Auto-approval percentage</p>
                                                </div>
                                            </div>

                                            <div className="pt-4 mt-auto">
                                                <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 font-medium leading-relaxed">
                                                    <span className="font-bold text-slate-900">Note:</span> Requests exceeding these limits will be assigned to a manager for manual review.
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    </TabsContent>

                    <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-6 pb-24">
                        {/* Statistics Grid */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                                <div className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                                            <Users className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Personnel</p>
                                            <p className="text-3xl font-black text-slate-900">{users.length}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                                <div className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white shadow-lg shadow-slate-500/30">
                                            <Briefcase className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Managers</p>
                                            <p className="text-3xl font-black text-slate-900">{users.filter(u => u.role === 'manager').length}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                                <div className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white shadow-lg shadow-red-500/30">
                                            <Shield className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">System Admins</p>
                                            <p className="text-3xl font-black text-slate-900">{users.filter(u => u.role === 'admin').length}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Search and Filter Toolbar */}
                        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                            <div className="relative w-full md:w-80">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Search by name or username..."
                                    className="pl-9 h-10 bg-white border-slate-200"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2 w-full md:w-auto">
                                <Select value={filterRole} onValueChange={setFilterRole}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <Filter className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Roles</SelectItem>
                                        <SelectItem value="employee">Employee</SelectItem>
                                        <SelectItem value="manager">Manager</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={filterGrade} onValueChange={setFilterGrade}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <Filter className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Grade" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Grades</SelectItem>
                                        <SelectItem value="1">Grade 1</SelectItem>
                                        <SelectItem value="2">Grade 2</SelectItem>
                                        <SelectItem value="3">Grade 3</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <ArrowUpDown className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Sort" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="name">Name</SelectItem>
                                        <SelectItem value="role">Role</SelectItem>
                                        <SelectItem value="grade">Grade</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <Card className="border-slate-200 shadow-sm overflow-hidden">
                            <CardHeader className="bg-slate-50/80 border-b border-slate-200 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg font-black tracking-tight">Personnel Registry</CardTitle>
                                    <CardDescription className="text-xs font-bold text-slate-500">Manage organizational authority and access levels.</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={fetchData} className="h-10 px-4 bg-white hover:bg-slate-50 font-bold text-[10px] uppercase tracking-widest border-slate-300">
                                    <RefreshCw className="h-3 w-3 mr-2" />
                                    Refresh Status
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader className="bg-slate-100/50">
                                        <TableRow className="hover:bg-transparent border-slate-200">
                                            <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Identity</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Clearance</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Grade</TableHead>
                                            <TableHead className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredAndSortedUsers.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="py-8 text-center text-slate-500">
                                                    {users.length === 0 ? "No users found." : "No matching users found."}
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredAndSortedUsers.map((user) => (
                                                <TableRow key={user.username} className="hover:bg-slate-50/50 border-slate-200 transition-colors">
                                                    <TableCell className="py-5 px-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md ${user.role === 'admin'
                                                                ? 'bg-gradient-to-br from-red-500 to-red-600'
                                                                : user.role === 'manager'
                                                                    ? 'bg-gradient-to-br from-slate-700 to-slate-900'
                                                                    : 'bg-gradient-to-br from-blue-500 to-blue-600'
                                                                }`}>
                                                                {user.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 text-sm leading-none mb-1.5">{user.name}</p>
                                                                <p className="text-[10px] font-medium text-slate-500">{user.username}</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={`font-bold uppercase text-[9px] tracking-wider px-3 py-1.5 rounded-lg border-2 ${user.role === 'admin'
                                                                ? 'border-red-200 bg-red-50 text-red-700'
                                                                : user.role === 'manager'
                                                                    ? 'border-slate-300 bg-slate-50 text-slate-700'
                                                                    : 'border-blue-200 bg-blue-50 text-blue-700'
                                                                }`}
                                                        >
                                                            {user.role}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {user.role === 'employee' && (
                                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100">
                                                                <Award className="h-3 w-3 text-slate-600" />
                                                                <span className="font-bold text-slate-900 text-xs">Grade {user.grade}</span>
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-right py-5 px-6">
                                                        {user.role === 'manager' && (
                                                            <div className="flex items-center justify-end gap-2">
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase italic">Global Manager</span>
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )))
                                        }
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="requests" className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-6 pb-24">
                        {/* Search and Filter Toolbar - Requests */}
                        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                            <div className="relative w-full md:w-80">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Search by name or ID..."
                                    className="pl-9 h-10 bg-white border-slate-200"
                                    value={requestSearch}
                                    onChange={(e) => setRequestSearch(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2 w-full md:w-auto">
                                <Select value={requestFilterStatus} onValueChange={setRequestFilterStatus}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <Filter className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="approved">Approved</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="rejected">Rejected</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={requestFilterType} onValueChange={setRequestFilterType}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <Filter className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="expense">Expense</SelectItem>
                                        <SelectItem value="leave">Leave</SelectItem>
                                        <SelectItem value="discount">Discount</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={requestSortBy} onValueChange={setRequestSortBy}>
                                    <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                                        <ArrowUpDown className="w-4 h-4 mr-2" />
                                        <SelectValue placeholder="Sort" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="date">Newest First</SelectItem>
                                        <SelectItem value="value">Highest Value</SelectItem>
                                        <SelectItem value="name">Requester Name</SelectItem>
                                    </SelectContent>
                                </Select>

                            </div>
                        </div>
                        <Card className="border-slate-200 shadow-sm overflow-hidden">
                            <CardHeader className="bg-slate-50/80 border-b border-slate-200 flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg font-black tracking-tight">Enterprise Request Registry</CardTitle>
                                    <CardDescription className="text-xs font-bold text-slate-500">Audit trail of all organizational leave, expense, and discount activities.</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={fetchData} className="h-10 px-4 bg-white hover:bg-slate-50 font-bold text-[10px] uppercase tracking-widest border-slate-300">
                                    <RefreshCw className="h-3 w-3 mr-2" />
                                    Sync Records
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader className="bg-slate-100/50">
                                        <TableRow className="hover:bg-transparent border-slate-200">
                                            <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">ID / Date</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Requester</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Type / Value</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Status</TableHead>
                                            <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Decision Reason</TableHead>
                                            <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Processed By</TableHead>
                                            <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600 text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredAndSortedRequests.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                                                    No matches found in the enterprise records.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredAndSortedRequests.map((req) => (
                                                <TableRow key={req.id} className="hover:bg-slate-50/50 border-slate-200 transition-colors">
                                                    <TableCell className="py-5 px-6">
                                                        <p className="font-bold text-slate-900 text-sm leading-none mb-1.5">#{req.id}</p>
                                                        <p className="text-[10px] font-medium text-slate-500">{new Date(req.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</p>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <div className={`h-9 w-9 rounded-lg flex items-center justify-center font-black text-white text-xs shadow-sm ${req.employee_grade === 3 ? 'bg-emerald-600' : req.employee_grade === 2 ? 'bg-purple-600' : 'bg-blue-600'}`}>
                                                                {req.employee_name?.charAt(0) || 'U'}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-slate-900 text-sm leading-none mb-1">{req.employee_name}</p>
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Grade {req.employee_grade || '?'}</p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            {req.type === 'expense' ? <IndianRupee className="h-3 w-3 text-slate-400" /> :
                                                                req.type === 'leave' ? <Calendar className="h-3 w-3 text-slate-400" /> :
                                                                    <Percent className="h-3 w-3 text-slate-400" />}
                                                            <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter">{req.type}</p>
                                                        </div>
                                                        <p className="text-xs font-medium text-slate-500">
                                                            {req.type === 'expense' ? `₹${req.value?.toLocaleString()}` :
                                                                req.type === 'leave' ? `${req.value} Days` :
                                                                    `${req.value}%`}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={`font-black uppercase text-[9px] tracking-widest px-2.5 py-1 rounded-md border-2 ${req.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                                                                req.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                                                    'bg-amber-50 text-amber-700 border-amber-200'
                                                                }`}
                                                        >
                                                            {req.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="py-5 px-6">
                                                        <p className="text-xs font-medium text-slate-600 max-w-sm line-clamp-2 italic">
                                                            "{req.decision_reason || 'System processed'}"
                                                        </p>
                                                    </TableCell>
                                                    <TableCell className="py-5 px-6">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`h-6 w-6 rounded-md flex items-center justify-center font-black text-white text-[8px] ${req.processed_by === 'NexusAI' ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                                                                {req.processed_by?.charAt(0) || 'S'}
                                                            </div>
                                                            <p className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{req.processed_by || 'System'}</p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right py-5 px-6">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setAuditRequest(req)}
                                                            className="h-9 w-9 p-0 border-2 border-slate-200 bg-white text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 rounded-lg transition-all"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div >

            <Dialog open={!!editingGrade} onOpenChange={(open) => !open && setEditingGrade(null)}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <span className="bg-slate-100 p-2 rounded-lg">
                                <Settings className="h-5 w-5 text-slate-600" />
                            </span>
                            Edit Grade {editingGrade} Protocols
                        </DialogTitle>
                        <DialogDescription>
                            Adjust the auto-approval thresholds for Grade {editingGrade} employees.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                        <div className="space-y-4">
                            <Label htmlFor="maxExpense" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Expense Limit</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                <Input
                                    id="maxExpense"
                                    type="number"
                                    value={editForm.maxExpense}
                                    onChange={(e) => setEditForm({ ...editForm, maxExpense: Number(e.target.value) })}
                                    className="pl-7 font-medium"
                                />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="maxLeave" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Leave Days</Label>
                            <div className="relative">
                                <Input
                                    id="maxLeave"
                                    type="number"
                                    value={editForm.maxLeave}
                                    onChange={(e) => setEditForm({ ...editForm, maxLeave: Number(e.target.value) })}
                                    className="pr-16 font-medium"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">DAYS</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="maxDiscount" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Discount %</Label>
                            <div className="relative">
                                <Input
                                    id="maxDiscount"
                                    type="number"
                                    value={editForm.maxDiscount}
                                    onChange={(e) => setEditForm({ ...editForm, maxDiscount: Number(e.target.value) })}
                                    className="pr-16 font-medium"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingGrade(null)}>Cancel</Button>
                        <Button onClick={handleSaveEdit} disabled={saving} className="bg-slate-900 hover:bg-slate-800">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog open={!!auditRequest} onOpenChange={(open) => !open && setAuditRequest(null)}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <div className="bg-indigo-50 p-2 rounded-lg">
                                <Shield className="h-5 w-5 text-indigo-600" />
                            </div>
                            Request Audit: #{auditRequest?.id}
                        </DialogTitle>
                        <DialogDescription>
                            Full audit log for policy-based decisioning.
                        </DialogDescription>
                    </DialogHeader>
                    {auditRequest && (
                        <div className="space-y-6 py-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Requester Identity</p>
                                    <p className="font-bold text-slate-900">{auditRequest.employee_name}</p>
                                    <p className="text-xs text-slate-500 font-medium">Employee Grade {auditRequest.employee_grade}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${auditRequest.status === 'approved' ? 'bg-emerald-100 text-emerald-700 font-bold' :
                                    auditRequest.status === 'rejected' ? 'bg-rose-100 text-rose-700 font-bold' :
                                        'bg-amber-100 text-amber-700 font-bold'
                                    }`}>
                                    {auditRequest.status}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Intelligence</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Request Type</span>
                                        <span className="font-bold text-slate-900 uppercase">{auditRequest.type}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Submitted Value</span>
                                        <span className="font-bold text-slate-900">
                                            {auditRequest.type === 'expense' ? `₹${auditRequest.value?.toLocaleString()}` :
                                                auditRequest.type === 'leave' ? `${auditRequest.value} Days` :
                                                    `${auditRequest.value}% Discount`}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Protocol Outcome</span>
                                        <span className="font-bold text-slate-900 italic text-right">"{auditRequest.decision_reason || 'Standard system processing applied.'}"</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                                        <span className="text-slate-500">Processing Authority</span>
                                        <span className="font-bold text-indigo-600 uppercase tracking-tight">{auditRequest.processed_by || 'NexusAI Protocol'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setAuditRequest(null)} className="font-bold text-xs uppercase tracking-widest">Close Audit</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
