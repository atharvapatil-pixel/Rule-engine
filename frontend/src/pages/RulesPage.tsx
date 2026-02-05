import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import { Award, IndianRupee, Calendar } from 'lucide-react';

interface Grade {
  maxExpense?: number;
  maxLeave?: number;
}

interface Rules {
  grade1: Grade;
  grade2: Grade;
  grade3: Grade;
}

export const RulesPage = () => {
  const [rules, setRules] = useState<Rules>({ grade1: {}, grade2: {}, grade3: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      const data = await adminService.getRules();
      setRules(data);
    } catch (error) {
      console.error('Failed to load rules:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  const gradeData = [
    { grade: 1, data: rules.grade1, color: 'bg-blue-500' },
    { grade: 2, data: rules.grade2, color: 'bg-purple-500' },
    { grade: 3, data: rules.grade3, color: 'bg-green-500' }
  ];

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Rules Management</h1>
        <p className="text-slate-600">Auto-approval thresholds for different employee grades</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {gradeData.map(({ grade, data, color }) => (
          <Card key={grade} className="border-slate-200 shadow-lg hover:shadow-xl transition-shadow" data-testid={`grade-${grade}-card`}>
            <CardHeader className="bg-slate-50/50 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`${color} rounded-full p-3`}>
                  <Award className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Grade {grade}</CardTitle>
                  <CardDescription>Employee Level {grade}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <IndianRupee className="h-4 w-4" />
                  <span className="text-sm font-medium">Maximum Expense</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">₹{data.maxExpense?.toLocaleString()}</p>
                <p className="text-xs text-slate-500">Auto-approval limit</p>
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm font-medium">Maximum Leave Days</span>
                </div>
                <p className="text-3xl font-bold text-slate-900">{data.maxLeave} days</p>
                <p className="text-xs text-slate-500">Annual leave limit</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <p className="text-xs text-slate-600">
                  <strong>Note:</strong> Requests exceeding these limits will be assigned to a manager for manual review.
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8 border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100">
          <CardTitle>Rule Engine Logic</CardTitle>
          <CardDescription>How auto-approval works</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4 text-slate-700">
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">1. Submission</h3>
              <p className="text-sm">Employee submits a request via the dashboard form.</p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">2. Evaluation</h3>
              <p className="text-sm">
                The system checks the request value against the employee's grade limits shown above.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-2">3. Decision</h3>
              <ul className="text-sm list-disc list-inside space-y-1 ml-2">
                <li>
                  <strong>Auto-Approved:</strong> Request is within the grade limit
                </li>
                <li>
                  <strong>Assigned to Manager:</strong> Request exceeds the grade limit
                </li>
                <li>
                  <strong>Special Cases:</strong> Discount requests always require manager approval
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
