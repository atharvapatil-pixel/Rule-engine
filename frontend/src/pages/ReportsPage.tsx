import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { adminService } from '@/services/adminService';
import { FileText, TrendingUp, Clock, XCircle, BarChart3, CheckCircle } from 'lucide-react';

export const ReportsPage = () => {
  const [reports, setReports] = useState<{
    statusData: any[];
    typeData: any[];
    efficiencyData: any[];
  }>({
    statusData: [],
    typeData: [],
    efficiencyData: [],
  })
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await adminService.getReports();
      setReports(data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalRequests = reports.statusData.reduce((sum: number, item: any) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 shadow-md rounded-lg">
          <p className="text-sm font-semibold text-slate-900">{payload[0].name}</p>
          <p className="text-sm text-slate-600">
            {payload[0].name === 'Approved' || payload[0].name === 'Rejected' || payload[0].name === 'Pending'
              ? `${payload[0].value} requests`
              : `${payload[0].value} requests`}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-4">
        <h1 className="text-3xl font-black text-slate-900 mb-1 tracking-tight">Analytics & Reports</h1>
        <p className="text-xs font-medium text-slate-500">Enterprise status overview and rule efficiency audit</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px,1fr] gap-6">
        {/* Left Column: Stats Cards - Refined Visuals */}
        <div className="flex flex-col gap-4 h-full">
          <Card className="flex-1 border-none shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white overflow-hidden relative group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <BarChart3 className="h-32 w-32" />
            </div>
            <CardContent className="p-6 relative z-10 flex flex-col justify-center h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Total Volume</p>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1" data-testid="total-requests">{totalRequests}</div>
              <p className="text-[9px] font-bold text-white/50 uppercase tracking-tighter">Enterprise Registry</p>
            </CardContent>
          </Card>

          <Card className="flex-1 border-none shadow-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden relative group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <CheckCircle className="h-32 w-32" />
            </div>
            <CardContent className="p-6 relative z-10 flex flex-col justify-center h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-white" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Success</p>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1" data-testid="approved-count">
                {reports.statusData.find((d: any) => d.name === 'Approved')?.value || 0}
              </div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-black">
                  {totalRequests > 0
                    ? `${Math.round(((reports.statusData.find((d: any) => d.name === 'Approved')?.value || 0) / totalRequests) * 100)}%`
                    : '0%'}
                </p>
                <p className="text-[9px] font-bold text-white/50 uppercase tracking-tighter">Approval Yield</p>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 border-none shadow-xl bg-gradient-to-br from-rose-500 to-red-600 text-white overflow-hidden relative group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <XCircle className="h-32 w-32" />
            </div>
            <CardContent className="p-6 relative z-10 flex flex-col justify-center h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-white" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Rejected</p>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1" data-testid="rejected-count">
                {reports.statusData.find((d: any) => d.name === 'Rejected')?.value || 0}
              </div>
              <div className="flex items-center gap-2">
                <p className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-black">
                  {totalRequests > 0
                    ? `${Math.round(((reports.statusData.find((d: any) => d.name === 'Rejected')?.value || 0) / totalRequests) * 100)}%`
                    : '0%'}
                </p>
                <p className="text-[9px] font-bold text-white/50 uppercase tracking-tighter">Rejection Rate</p>
              </div>
            </CardContent>
          </Card>

          <Card className="flex-1 border-none shadow-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white overflow-hidden relative group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Clock className="h-32 w-32" />
            </div>
            <CardContent className="p-6 relative z-10 flex flex-col justify-center h-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/70">Pending</p>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1" data-testid="pending-count">
                {reports.statusData.find((d: any) => d.name === 'Pending')?.value || 0}
              </div>
              <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest animate-pulse">Action Required</p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Visuals */}
        <div className="flex flex-col gap-6">
          {/* Top Row: Distribution Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card className="border-slate-200 shadow-lg overflow-hidden flex flex-col">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3">
                <CardTitle className="text-sm font-black tracking-tight">Status Distribution</CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase text-slate-400">By approval status</CardDescription>
              </CardHeader>
              <CardContent className="p-4 flex-1">
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                    <Pie
                      data={reports.statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(props: any) => `${props.name || ''}: ${((props.percent || 0) * 100).toFixed(0)}%`}
                      outerRadius={75}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {reports.statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-lg overflow-hidden flex flex-col">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3">
                <CardTitle className="text-sm font-black tracking-tight">Type Volume</CardTitle>
                <CardDescription className="text-[9px] font-bold uppercase text-slate-400">By request category</CardDescription>
              </CardHeader>
              <CardContent className="p-4 flex-1">
                <ResponsiveContainer width="100%" height={270}>
                  <BarChart data={reports.typeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[5, 5, 0, 0]} barSize={40}>
                      {reports.typeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Bottom Row: Rule Efficiency */}
          <Card className="border-slate-200 shadow-lg overflow-hidden h-full flex flex-col">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3">
              <CardTitle className="text-sm font-black tracking-tight">Rule Engine Efficiency</CardTitle>
              <CardDescription className="text-[9px] font-bold uppercase text-slate-400">Auto-approval vs Manual intervention</CardDescription>
            </CardHeader>
            <CardContent className="p-6 flex-1 flex flex-col justify-center">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reports.efficiencyData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {reports.efficiencyData?.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="bottom" height={30} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">Core Performance</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-2xl font-black text-slate-900 leading-none">
                          {totalRequests > 0
                            ? `${Math.round(((reports.efficiencyData?.find((d: any) => d.name === 'Auto-Approved')?.value || 0) / totalRequests) * 100)}%`
                            : '0%'}
                        </p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">Auto-Rate</p>
                      </div>
                      <div>
                        <p className="text-2xl font-black text-indigo-600 leading-none">
                          {reports.efficiencyData?.find((d: any) => d.name === 'Manual Review')?.value || 0}
                        </p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase mt-1">Exceptions</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-green-50/50 border border-green-100">
                    <p className="text-[9px] font-black text-green-700 uppercase tracking-tight mb-0.5">Efficiency Goal</p>
                    <p className="text-[10px] text-green-800 font-medium">Auto-approve target: {'>'}70% volume.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

