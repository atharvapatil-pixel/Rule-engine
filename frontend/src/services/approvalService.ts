import apiClient from '@/lib/api';
import { mockRequestService } from '@/lib/mockAuth';

const IS_MOCK_MODE = process.env.REACT_APP_API_MODE !== 'live';

export const approvalService = {
    getAssignedRequests: async (userRole: string): Promise<any[]> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.getAssignedRequests(userRole)
        }
        const response = await apiClient.get(`/requests/assigned?role=${userRole}`)
        return response.data
    },

    makeDecision: async (
        id: string,
        action: string,
        reason: string,
        processedBy: string
    ): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.makeDecision(id, action, reason, processedBy)
        }
        // POST /api/v1/approvals/{id}/decision
        const response = await apiClient.post(`/approvals/${id}/decision`, {
            action,
            reason,
            processedBy,
        })
        return response.data
    },
}
