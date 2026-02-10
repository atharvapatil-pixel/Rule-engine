import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, IndianRupee, TrendingDown, Info, Upload, CheckSquare, BarChart3, Clock, CheckCircle, XCircle, AlertCircle, Percent, Send } from 'lucide-react';
import { requestService } from '@/services/requestService';
import { approvalService } from '@/services/approvalService';
import { adminService } from '@/services/adminService';
import { useRules } from '@/context/RuleContext';
import { toast } from 'sonner';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { getLimit, isWithinLimit, loading: rulesLoading } = useRules();
  const [personalRequests, setPersonalRequests] = useState<any[]>([]);
  const [assignedRequests, setAssignedRequests] = useState<any[]>([]);

  // Fetch requests for managers/admins
  const fetchRequests = useCallback(async () => {
    if (!user) return;
    try {
      // 1. Always fetch personal requests for budget tracking
      const personalData = await requestService.getMyRequests(user.username);
      setPersonalRequests(personalData || []);

      // 2. Fetch role-specific "managed" requests
      if (user.role === 'manager') {
        const assignedData = await approvalService.getAssignedRequests(user.role);
        setAssignedRequests(assignedData || []);
      } else if (user.role === 'admin') {
        const allData = await adminService.getAllRequests();
        setAssignedRequests(allData || []);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }, [user]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Stats for the logged-in user (Personal)
  const totalPersonalRequests = personalRequests.length;
  const pendingPersonalRequests = personalRequests.filter(r => r.status === 'pending').length;

  // Stats for Manager/Admin (Team/System)
  const totalAssignedRequests = assignedRequests.length;
  const pendingAssignedRequests = assignedRequests.filter(r => r.status === 'pending').length;

  // Calculate Utilized Quotas (only from 'approved' personal requests)
  const leaveUtilized = personalRequests
    .filter(r => r.type === 'leave' && r.status === 'approved')
    .reduce((sum, r) => sum + (parseFloat(r.value) || 0), 0);

  const expenseUtilized = personalRequests
    .filter(r => r.type === 'expense' && r.status === 'approved')
    .reduce((sum, r) => sum + (parseFloat(r.value) || 0), 0);

  const getProgressWidth = (current: number, total: number | null) => {
    if (!total || total === 0) return '0%';
    const percentage = Math.min((current / total) * 100, 100);
    return `${percentage}%`;
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'leave':
        return <FileText className="h-5 w-5" />;
      case 'expense':
        return <IndianRupee className="h-5 w-5" />;
      case 'discount':
        return <TrendingDown className="h-5 w-5" />;
      default:
        return null;
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">
          Welcome back, {user?.name?.split(' ')[0] || user?.username}!
        </h1>
        <p className="text-sm font-medium text-slate-500">
          {(user?.role === 'employee' || user?.role === 'manager')
            ? `Submit your leave, expense, or discount requests. ${user?.role === 'employee' ? `Your Grade ${user?.grade} limits apply.` : 'Your requests will be reviewed by an Administrator.'}`
            : 'Access global reports and manage approval rules.'}
        </p>
      </div>

      {/* Stats Cards - Enhanced Employee View with Balance Tracking */}
      {user.role === 'employee' && user.grade && !rulesLoading && (
        <div className="space-y-6 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expense Budget</CardTitle>
                <div className="p-2 rounded-lg bg-blue-50 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <IndianRupee className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="text-2xl font-black text-slate-900 mb-0.5 tracking-tight">
                  ₹{Math.max(0, (getLimit(user.role, user.grade, 'expense') || 0) - expenseUtilized).toLocaleString()} / ₹{getLimit(user.role, user.grade, 'expense')?.toLocaleString()}
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[10px] font-bold text-slate-400">REMAINING POWER</p>
                  <p className="text-[10px] font-black text-blue-600">{Math.round((Math.max(0, (getLimit(user.role, user.grade, 'expense') || 0) - expenseUtilized) / (getLimit(user.role, user.grade, 'expense') || 1)) * 100)}%</p>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 transition-all duration-1000 ease-out"
                    style={{ width: getProgressWidth(Math.max(0, (getLimit(user.role, user.grade, 'expense') || 0) - expenseUtilized), getLimit(user.role, user.grade, 'expense')) }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leave Balance</CardTitle>
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-500 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                  <FileText className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="text-2xl font-black text-slate-900 mb-0.5 tracking-tight">
                  {Math.round(Math.max(0, (getLimit(user.role, user.grade, 'leave') || 0) - leaveUtilized))} / {Math.round(getLimit(user.role, user.grade, 'leave') || 0)} Days
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[10px] font-bold text-slate-400">AVAILABLE QUOTA</p>
                  <p className="text-[10px] font-black text-indigo-600">{Math.round((Math.max(0, (getLimit(user.role, user.grade, 'leave') || 0) - leaveUtilized) / (getLimit(user.role, user.grade, 'leave') || 1)) * 100)}%</p>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
                    style={{ width: getProgressWidth(Math.max(0, (getLimit(user.role, user.grade, 'leave') || 0) - leaveUtilized), getLimit(user.role, user.grade, 'leave')) }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max Discount</CardTitle>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Percent className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-slate-900 mb-0.5 tracking-tight">
                  {getLimit(user.role, user.grade, 'discount') || '0'}%
                </div>
                <p className="text-[10px] font-bold text-slate-400">AUTO-APPROVAL LIMIT</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-none shadow-xl bg-gradient-to-br from-indigo-600 to-blue-700 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Send className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Send className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-sm font-black uppercase tracking-widest text-white/70">Total Submissions</p>
                </div>
                <div className="text-5xl font-black tracking-tighter mb-1">{totalPersonalRequests}</div>
                <p className="text-xs font-medium text-white/60">Lifetime request volume</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Clock className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-sm font-black uppercase tracking-widest text-white/70">Pending Action</p>
                </div>
                <div className="text-5xl font-black tracking-tighter mb-1">{pendingPersonalRequests}</div>
                <p className="text-xs font-medium text-white/60">Currently awaiting review</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
      {/* Manager Dashboard */}
      {user.role === 'manager' && (
        <div className="space-y-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Clock className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Pending Requests</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">
                  {assignedRequests.filter((r: any) => r.status === 'pending').length}
                </div>
                <p className="text-xs font-medium text-white/60">Awaiting your review</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <CheckCircle className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Total Approved</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">
                  {assignedRequests.filter((r: any) => r.status === 'approved').length}
                </div>
                <p className="text-xs font-medium text-white/60">Successfully processed</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-rose-500 to-red-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <XCircle className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <XCircle className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Total Rejected</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">
                  {assignedRequests.filter((r: any) => r.status === 'rejected').length}
                </div>
                <p className="text-xs font-medium text-white/60">Declined requests</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-8 text-center">
              <CheckSquare className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Approval Queue</h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Navigate to "Approval Queue" to review and process pending requests from all employees.
              </p>
              <div className="flex justify-center gap-4">
                <div className="text-center">
                  <p className="text-2xl font-black text-amber-600">{assignedRequests.filter((r: any) => r.urgent && r.status === 'pending').length}</p>
                  <p className="text-xs font-medium text-slate-500">Urgent</p>
                </div>
                <div className="h-12 w-px bg-slate-200" />
                <div className="text-center">
                  <p className="text-2xl font-black text-slate-900">{assignedRequests.filter((r: any) => r.status === 'pending').length}</p>
                  <p className="text-xs font-medium text-slate-500">Active Requests</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Admin Dashboard */}
      {user.role === 'admin' && (
        <div className="space-y-8 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <CheckSquare className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <CheckSquare className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Active Requests</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">
                  {assignedRequests.filter((r: any) => r.status === 'pending').length}
                </div>
                <p className="text-xs font-medium text-white/60">System-wide pending queue</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl bg-gradient-to-br from-purple-500 to-violet-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BarChart3 className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Active Rules</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">3</div>
                <p className="text-xs font-medium text-white/60">Operational grade protocols</p>
              </CardContent>
            </Card>


            <Card className="border-none shadow-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <AlertCircle className="h-32 w-32" />
              </div>
              <CardContent className="p-8 relative z-10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <AlertCircle className="h-6 w-6 text-white" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Urgent Pending</p>
                </div>
                <div className="text-4xl md:text-5xl font-black tracking-tighter mb-1">
                  {assignedRequests.filter((r: any) => r.urgent && r.status === 'pending').length}
                </div>
                <p className="text-xs font-medium text-white/60">Priority review required</p>
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Admin Command Center</h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Access system reports, manage approval rules, and oversee personnel from the navigation menu.
              </p>
              <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
                <div className="text-center">
                  <p className="text-2xl font-black text-blue-600">Smart Rules</p>
                  <p className="text-xs font-medium text-slate-500 mt-1">Configure Limits</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-purple-600">Personnel</p>
                  <p className="text-xs font-medium text-slate-500 mt-1">Manage Users</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black text-emerald-600">Reports</p>
                  <p className="text-xs font-medium text-slate-500 mt-1">View Analytics</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}


    </div>
  );
};
