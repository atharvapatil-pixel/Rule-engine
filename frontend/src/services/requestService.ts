import apiClient from '@/lib/api';

export const requestService = {
    createRequest: async (formData: FormData, user: any): Promise<any> => {
        // POST /api/v1/requests (Use FormData for file uploads)
        const response = await apiClient.post("/requests", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        })
        const request = response.data.request
        return {
            ...request,
            status: request.status === 'assigned' ? 'pending' : request.status
        }
    },

    getMyRequests: async (username?: string): Promise<any[]> => {
        const response = await apiClient.get("/requests/my")
        // Map backend 'request_type' to frontend 'type' to match mock and components
        return (response.data.requests || []).map((req: any) => ({
            ...req,
            type: req.request_type,
            status: req.status === 'assigned' ? 'pending' : req.status,
            date: req.created_at ? new Date(req.created_at).toLocaleDateString() : 'N/A'
        }))
    },
}
