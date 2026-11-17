const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  dataset_count: number;
  dashboard_count: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

class ApiService {
  private getHeaders(contentType = 'application/json'): HeadersInit {
    const headers: HeadersInit = {};
    if (contentType) {
      headers['Content-Type'] = contentType;
    }
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('dataforge_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return headers;
  }

  private async handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ detail: 'An unexpected network error occurred' }));
      throw new Error(errorData.detail || `HTTP Error ${res.status}`);
    }
    return res.json();
  }

  // Auth Endpoints
  async register(data: { name: string; email: string; password: string; role?: string }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<AuthResponse>(res);
  }

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<AuthResponse>(res);
  }

  async getMe(): Promise<User> {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<User>(res);
  }

  async logout(): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return this.handleResponse(res);
  }

  // Workspaces Endpoints
  async getWorkspaces(): Promise<Workspace[]> {
    const res = await fetch(`${API_BASE_URL}/workspaces`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Workspace[]>(res);
  }

  async createWorkspace(data: { name: string; description?: string }): Promise<Workspace> {
    const res = await fetch(`${API_BASE_URL}/workspaces`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Workspace>(res);
  }

  async getWorkspace(id: string): Promise<Workspace> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${id}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Workspace>(res);
  }

  async updateWorkspace(id: string, data: { name?: string; description?: string }): Promise<Workspace> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Workspace>(res);
  }

  async deleteWorkspace(id: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/workspaces/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return this.handleResponse(res);
  }

  // Health
  async health(): Promise<{ status: string; database: string; storage: string }> {
    const res = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`);
    return this.handleResponse(res);
  }
}

export const api = new ApiService();
