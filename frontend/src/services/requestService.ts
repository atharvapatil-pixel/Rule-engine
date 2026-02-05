import apiClient from '@/lib/api';
import { mockRequestService } from '@/lib/mockAuth';

const IS_MOCK_MODE = process.env.REACT_APP_API_MODE !== 'live';

export const requestService = {
    createRequest: async (formData: FormData, user: any): Promise<any> => {
        if (IS_MOCK_MODE) {
            // mockRequestService needs raw data, not FormData
            const data: any = {}
            formData.forEach((value, key) => {
                // Ensure correct types for mock service
                if (key === "urgent") {
                    data[key] = value === "true"
                } else if (key === "value") {
                    data[key] = parseFloat(value as string)
                } else {
                    data[key] = value
                }
            })
            return mockRequestService.createRequest(data, user)
        }
        // POST /api/v1/requests (Use FormData for file uploads)
        const response = await apiClient.post("/requests", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        })
        return response.data
    },

    getMyRequests: async (username?: string): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockRequestService.getMyRequests(username)
        }
        const response = await apiClient.get("/requests/my")
        return response.data
    },
}
