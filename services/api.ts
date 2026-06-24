// API client placeholder — Phase 2 will connect to real backend
const API_BASE_URL = 'https://api.aura-os.io/v1';

interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    try {
      // Placeholder — returns mock data
      return { data: {} as T, success: true };
    } catch (error) {
      return { data: {} as T, success: false, error: 'Network error' };
    }
  }

  async post<T>(endpoint: string, body: Record<string, unknown>): Promise<ApiResponse<T>> {
    try {
      return { data: {} as T, success: true };
    } catch (error) {
      return { data: {} as T, success: false, error: 'Network error' };
    }
  }
}

export const api = new ApiClient(API_BASE_URL);
