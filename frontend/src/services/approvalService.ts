import apiClient from '@/lib/api';

export const approvalService = {
    getAssignedRequests: async (userRole: string): Promise<any[]> => {
        const response = await apiClient.get(`/approvals/assigned?role=${userRole}`)
        // Map backend 'request_type' to frontend 'type' and flatten user info
        return (response.data.requests || []).map((req: any) => ({
            ...req,
            type: req.request_type,
            // Map backend 'assigned' to frontend 'pending'
            status: req.status === 'assigned' ? 'pending' : req.status,
            employee_name: req.user?.name || 'Unknown',
            employee_grade: req.user?.grade,
            date: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A'
        }))
    },

    makeDecision: async (
        id: string,
        action: string,
        reason: string,
        processedBy: string
    ): Promise<any> => {
        // POST /api/v1/approvals/{id}/decision
        const response = await apiClient.post(`/approvals/${id}/decision`, {
            decision_action: action,
            reason,
            processedBy,
        })
        return response.data
    },
}
