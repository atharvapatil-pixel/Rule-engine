import apiClient from '@/lib/api';

export const adminService = {
    getReports: async (): Promise<any> => {
        const response = await apiClient.get("/admin/reports/summary")
        const data = response.data

        // Transform Backend counts -> Frontend chart data structures
        return {
            statusData: [
                { name: "Approved", value: data.approved, fill: "#10B981" },
                { name: "Rejected", value: data.rejected, fill: "#EF4444" },
                { name: "Pending", value: data.assigned + (data.pending || 0), fill: "#F59E0B" },
            ],
            typeData: [
                { name: "Leave", count: data.by_type?.leave || 0, fill: "#2563EB" },
                { name: "Expense", count: data.by_type?.expense || 0, fill: "#8B5CF6" },
                { name: "Discount", count: data.by_type?.discount || 0, fill: "#10B981" },
            ],
            efficiencyData: [
                { name: "Auto-Approved", value: data.rule_hits?.auto_approved || 0, fill: "#10B981" },
                { name: "Manual Review", value: (data.total_requests || 0) - (data.rule_hits?.auto_approved || 0), fill: "#6366F1" },
            ],
        }
    },

    getAllRequests: async (): Promise<any> => {
        const response = await apiClient.get("/admin/requests/all")
        return (response.data.requests || []).map((req: any) => ({
            ...req,
            type: req.request_type,
            status: req.status === 'assigned' ? 'pending' : req.status,
            employee_name: req.user?.name,
            employee_grade: req.user?.grade,
            date: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A'
        }))
    },

    getRules: async (): Promise<any> => {
        const response = await apiClient.get("/admin/rules")

        // Transform Backend API (Array) -> Frontend State (Object by Grade)
        const rules = response.data.grade_limits;
        const mappedRules: any = {};

        // Helper to find limit value
        const findLimit = (grade: number, type: string) => {
            const limit = rules.find((r: any) => r.grade === grade && r.request_type === type);
            // Parse decimal to number as backend sends it as a string
            return limit ? parseFloat(limit.annual_limit) : 0;
        };

        [1, 2, 3].forEach(grade => {
            mappedRules[`grade${grade}`] = {
                maxExpense: findLimit(grade, 'expense'),
                maxLeave: findLimit(grade, 'leave'),
                maxDiscount: findLimit(grade, 'discount')
            };
        });

        return mappedRules;
    },

    updateRules: async (rules: any): Promise<any> => {
        // Use new bulk update endpoint
        const response = await apiClient.put("/admin/rules/update_limits", rules)
        return response.data
    },

    getUsers: async (): Promise<any> => {
        const response = await apiClient.get("/admin/users/all")
        return response.data.users
    },

    updateUserRole: async (username: string, newRole: string): Promise<any> => {
        const response = await apiClient.put(`/admin/users/${username}/role`, { role: newRole })
        return response.data
    },

    updateManagerGrade: async (username: string, grade: number): Promise<any> => {
        const response = await apiClient.put(`/admin/users/${username}/grade`, { grade })
        return response.data
    },
}
