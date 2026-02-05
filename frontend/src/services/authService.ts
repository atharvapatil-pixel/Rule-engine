import apiClient from '@/lib/api';
import { mockAuthService } from '@/lib/mockAuth';

const IS_MOCK_MODE = process.env.REACT_APP_API_MODE !== 'live';

export const authService = {
    login: async (username: string, password: string): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockAuthService.login(username, password)
        }
        const response = await apiClient.post("/auth/login", { username, password })
        return response.data
    },

    logout: (): void => {
        sessionStorage.removeItem("access_token")
        // If there's a backend logout endpoint, call it here
    },

    register: async (userData: any): Promise<any> => {
        if (IS_MOCK_MODE) {
            return mockAuthService.register(userData)
        }
        const response = await apiClient.post("/auth/register", userData)
        return response.data
    },
}
