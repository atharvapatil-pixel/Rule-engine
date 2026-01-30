import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { mockRequestService } from '@/lib/mockAuth';
import { FileText, TrendingUp, Clock } from 'lucide-react';

export const ReportsPage = () => {
  const [reports, setReports] = useState({ statusData: [], typeData: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const data = await mockRequestService.getReports();
      setReports(data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalRequests = reports.statusData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }) => {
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
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Analytics & Reports</h1>
        <p className="text-slate-600">Overview of all requests and their status across the organization</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900" data-testid="total-requests">{totalRequests}</div>
            <p className="text-xs text-slate-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Approved</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="approved-count">
              {reports.statusData.find((d) => d.name === 'Approved')?.value || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {totalRequests > 0
                ? `${Math.round(((reports.statusData.find((d) => d.name === 'Approved')?.value || 0) / totalRequests) * 100)}%`
                : '0%'}{' '}
              of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="rejected-count">
              {reports.statusData.find((d) => d.name === 'Rejected')?.value || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {totalRequests > 0
                ? `${Math.round(((reports.statusData.find((d) => d.name === 'Rejected')?.value || 0) / totalRequests) * 100)}%`
                : '0%'}{' '}
              of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Pending</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600" data-testid="pending-count">
              {reports.statusData.find((d) => d.name === 'Pending')?.value || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">Awaiting review</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart - Status Distribution */}
        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle>Request Status Distribution</CardTitle>
            <CardDescription>Breakdown by approval status</CardDescription>
          </CardHeader>
          <CardContent className="p-6" data-testid="status-pie-chart">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={reports.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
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

        {/* Bar Chart - Type Distribution */}
        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle>Request Type Volume</CardTitle>
            <CardDescription>Breakdown by request type</CardDescription>
          </CardHeader>
          <CardContent className="p-6" data-testid="type-bar-chart">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reports.typeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fill: '#64748B' }} />
                <YAxis tick={{ fill: '#64748B' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {reports.typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

import { XCircle } from 'lucide-react';
