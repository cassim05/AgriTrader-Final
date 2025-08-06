const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/api/health');
  }

  // Generate OTP
  async generateOTP(email: string, password: string) {
    return this.request('/api/otp/generate', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Verify OTP
  async verifyOTP(email: string, otp: string) {
    return this.request('/api/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }

  // Resend OTP
  async resendOTP(email: string, password: string) {
    return this.request('/api/otp/resend', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }
}

export const apiService = new ApiService(); 