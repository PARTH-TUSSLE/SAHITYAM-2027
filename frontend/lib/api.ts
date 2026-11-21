import axios, { AxiosError, AxiosRequestConfig } from "axios";

// Error response interface
interface ErrorResponse {
  error?: string;
  code?: string;
  details?: any;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// Request retry configuration
const MAX_RETRIES = 0; // Disabled for static site mode
const REQUEST_TIMEOUT = 10000;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token if present in localStorage
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - silent in static mode so users never see errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorResponse>) => {
    return Promise.reject(error);
  }
);

export default apiClient;
