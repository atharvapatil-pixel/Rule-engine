import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios"
import { storage } from "@/lib/storage";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for adding Authorization header
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // ALWAYS fetch token inside the interceptor to get the latest value
    const token = storage.getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

// Interceptor for handling 401 errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response && error.response.status === 401) {
      // Clear token on 401
      storage.removeToken()

      // ONLY redirect if we are not already on the login page to avoid infinite refresh loop
      if (window.location.pathname !== "/login") {
        window.location.href = "/login"
      }
    }
    return Promise.reject(error.response ? error.response.data : error)
  }
)

export default apiClient;

