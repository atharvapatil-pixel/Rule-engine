import apiClient from '@/lib/api';

export const authService = {
    login: async (username: string, password: string): Promise<any> => {
        const response = await apiClient.post("/auth/login", { username, password })
        return response.data
    },

    logout: (): void => {
        sessionStorage.removeItem("access_token")
        // If there's a backend logout endpoint, call it here
    },

    register: async (userData: any): Promise<any> => {
        const response = await apiClient.post("/auth/register", userData)
        return response.data
    },
}
