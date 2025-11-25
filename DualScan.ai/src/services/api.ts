// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Request timeout in milliseconds
const REQUEST_TIMEOUT = 60000; // 60 seconds (increased for cloud hosting)

// Helper function to create fetch with timeout
const fetchWithTimeout = async (url: string, options: RequestInit = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout - The server is taking longer than expected. This may be due to server startup time. Please try again in a moment.');
    }
    throw error;
  }
};

// Types
export interface User {
  id: number;
  username: string;
  email: string;
  age: number;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  age: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface ApiError {
  error: string;
}

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// API functions
export const authAPI = {
  // Login user
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Login failed");
    }

    return result;
  },

  // Register user
  signup: async (data: SignupRequest): Promise<AuthResponse> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Registration failed");
    }

    return result;
  },

  // Get user profile
  getProfile: async (userId: number): Promise<{ status: string; user: User }> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/profile/${userId}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to get profile");
    }

    return result;
  },

  // Update user profile
  updateProfile: async (userId: number, data: Partial<User>): Promise<{ message: string; user: User }> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/profile/${userId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Failed to update profile");
    }

    return result;
  },
};

// Brain analysis API
export const brainAPI = {
  // Analyze brain MRI
  analyze: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("token");
    const response = await fetchWithTimeout(`${API_BASE_URL}/brain/analyze`, {
      method: "POST",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Brain analysis failed");
    }

    return result;
  },

  // Get analysis history with better error handling
  getHistory: async (page = 1, perPage = 50): Promise<any> => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/brain/history?page=${page}&per_page=${perPage}`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to get brain analysis history");
      }

      // Ensure we always return an analyses array
      return {
        ...result,
        analyses: result.analyses || []
      };
    } catch (error) {
      console.error("Brain history API error:", error);
      // Return empty result instead of throwing
      return {
        status: "error",
        analyses: [],
        pagination: {
          page: 1,
          per_page: perPage,
          total: 0,
          pages: 0,
          has_next: false,
          has_prev: false
        }
      };
    }
  },

  // Get specific analysis
  getAnalysis: async (analysisId: number): Promise<any> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/brain/analysis/${analysisId}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to get brain analysis");
    }

    return result;
  },
};

// Pneumonia analysis API
export const pneumoniaAPI = {
  // Analyze chest X-ray
  analyze: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);

    const token = localStorage.getItem("token");
    const response = await fetchWithTimeout(`${API_BASE_URL}/pneumonia/predict`, {
      method: "POST",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Pneumonia analysis failed");
    }

    return result;
  },

  // Get analysis history with better error handling
  getHistory: async (page = 1, perPage = 50): Promise<any> => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/pneumonia/history?page=${page}&per_page=${perPage}`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to get pneumonia analysis history");
      }

      // Ensure we always return an analyses array
      return {
        ...result,
        analyses: result.analyses || []
      };
    } catch (error) {
      console.error("Pneumonia history API error:", error);
      // Return empty result instead of throwing
      return {
        status: "error",
        analyses: [],
        pagination: {
          page: 1,
          per_page: perPage,
          total: 0,
          pages: 0,
          has_next: false,
          has_prev: false
        }
      };
    }
  },

  // Get specific analysis
  getAnalysis: async (analysisId: number): Promise<any> => {
    const response = await fetchWithTimeout(`${API_BASE_URL}/pneumonia/analysis/${analysisId}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to get pneumonia analysis");
    }

    return result;
  },
};

// Server warming API with enhanced error handling
export const serverAPI = {
  // Warm up the server to prevent cold starts
  warmup: async (): Promise<any> => {
    try {
      // First try a simple health check
      if (import.meta.env.DEV) {
        console.log("🔍 Attempting server warmup...");
      }
      
      const response = await fetchWithTimeout(`${API_BASE_URL}/warmup`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      // Accept both full success and partial success
      if (response.ok) {
        if (import.meta.env.DEV) {
          console.log("✅ Server warmup response:", result);
        }
        return result;
      } else {
        throw new Error(result.message || "Server warmup failed");
      }
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error("❌ Warmup failed, trying fallback...", error);
      }
      
      // Fallback: Try simple health check
      try {
        const healthResponse = await fetchWithTimeout(`${API_BASE_URL}/health`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        
        if (healthResponse.ok) {
          const healthResult = await healthResponse.json();
          if (import.meta.env.DEV) {
            console.log("✅ Fallback health check successful:", healthResult);
          }
          
          // Return a simulated warmup response
          return {
            status: "warmed_up",
            message: "Server is ready (via health check)",
            database_connected: true,
            models_loaded: false,
            warmup_time: "0s"
          };
        }
      } catch (healthError) {
        if (import.meta.env.DEV) {
          console.error("❌ Health check also failed:", healthError);
        }
      }
      
      // If both fail, throw the original error
      throw error;
    }
  },

  // Check server health with fallback
  healthCheck: async (): Promise<any> => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Health check failed");
      }

      return result;
    } catch (error) {
      // Fallback to main endpoint
      try {
        const response = await fetchWithTimeout(`${API_BASE_URL}/`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();
        return result;
      } catch (fallbackError) {
        throw error; // Throw original error
      }
    }
  },
};

// Keep-alive service to prevent server sleep
class KeepAliveService {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private readonly interval = 4 * 60 * 1000; // 4 minutes

  start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    if (import.meta.env.DEV) {
      console.log("🔄 Starting frontend keep-alive service");
    }
    
    // Ping immediately
    this.ping();
    
    // Set up interval
    this.intervalId = setInterval(() => {
      this.ping();
    }, this.interval);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    if (import.meta.env.DEV) {
      console.log("🛑 Frontend keep-alive service stopped");
    }
  }

  private async ping() {
    try {
      const response = await fetch(`${API_BASE_URL}/keep-alive`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        // Silent success - no console logs in production
        if (import.meta.env.DEV) {
          console.log("🟢 Keep-alive ping successful");
        }
      } else {
        if (import.meta.env.DEV) {
          console.log("🟡 Keep-alive ping returned", response.status);
        }
      }
    } catch (error) {
      // Only log errors in development
      if (import.meta.env.DEV) {
        console.log("🔴 Keep-alive ping failed:", error);
      }
    }
  }
}

// Global keep-alive instance
const keepAliveService = new KeepAliveService();

// Auto-start keep-alive when API is imported
if (typeof window !== 'undefined') {
  // Start keep-alive service when the page loads
  window.addEventListener('load', () => {
    keepAliveService.start();
  });
  
  // Stop keep-alive when page unloads
  window.addEventListener('beforeunload', () => {
    keepAliveService.stop();
  });
}

// Utility functions
export const authUtils = {
  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem("token");
    return !!token;
  },

  // Get current user from localStorage
  getCurrentUser: (): User | null => {
    const userData = localStorage.getItem("user");
    if (!userData) return null;

    try {
      return JSON.parse(userData);
    } catch {
      return null;
    }
  },

  // Clear authentication data
  logout: (): void => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

// Export keep-alive service for manual control
export const keepAlive = {
  start: () => keepAliveService.start(),
  stop: () => keepAliveService.stop(),
};