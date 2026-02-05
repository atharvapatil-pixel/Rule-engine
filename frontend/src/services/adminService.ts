import apiClient from '@/lib/api';
import { mockRequestService, mockAuthService } from '@/lib/mockAuth';

const IS_MOCK_MODE = process.env.REACT_APP_API_MODE !== 'live';

export const adminService = {
    getReports: async (): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.getReports()
        }
        const response = await apiClient.get("/admin/reports")
        return response.data
    },

    getAllRequests: async (): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.getAllRequests()
        }
        const response = await apiClient.get("/admin/requests")
        return response.data
    },

    getRules: async (): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.getRules()
        }
        const response = await apiClient.get("/admin/rules")
        return response.data
    },

    updateRules: async (rules: any): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.updateRules(rules)
        }
        const response = await apiClient.put("/admin/rules", rules)
        return response.data
    },

    getUsers: async (): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockAuthService.getUsers()
        }
        const response = await apiClient.get("/admin/users")
        return response.data
    },

    updateUserRole: async (username: string, newRole: string): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockAuthService.updateUserRole(username, newRole)
        }
        const response = await apiClient.post("/admin/update-role", { username, role: newRole })
        return response.data
    },

    updateManagerGrade: async (username: string, grade: number): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockAuthService.updateManagerGrade(username, grade)
        }
        const response = await apiClient.post("/admin/update-manager-grade", { username, grade })
        return response.data
    },
}
