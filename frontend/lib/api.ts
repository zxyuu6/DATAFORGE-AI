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

export interface DatasetColumn {
  id: string;
  dataset_id: string;
  column_name: string;
  physical_type: string;
  semantic_type: string;
  description?: string;
  nullable: boolean;
  metadata_json: string;
}

export interface Dataset {
  id: string;
  workspace_id: string;
  name: string;
  original_filename: string;
  format: string;
  file_size: number;
  row_count: number;
  column_count: number;
  status: string;
  created_at: string;
  updated_at: string;
  quality_score: number;
}

export interface DatasetDetail extends Dataset {
  columns: DatasetColumn[];
}

export interface DatasetPreview {
  columns: string[];
  rows: Record<string, any>[];
  total_rows: number;
  is_cleaned: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

class ApiService {
  private getHeaders(contentType: string | null = 'application/json'): HeadersInit {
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

  // Datasets Endpoints
  async uploadDataset(formData: FormData): Promise<DatasetDetail> {
    const headers = this.getHeaders(null); // Let browser set boundary
    const res = await fetch(`${API_BASE_URL}/datasets/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return this.handleResponse<DatasetDetail>(res);
  }

  async getDatasets(workspaceId?: string): Promise<Dataset[]> {
    const url = workspaceId
      ? `${API_BASE_URL}/datasets?workspace_id=${encodeURIComponent(workspaceId)}`
      : `${API_BASE_URL}/datasets`;
    const res = await fetch(url, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<Dataset[]>(res);
  }

  async getDataset(id: string): Promise<DatasetDetail> {
    const res = await fetch(`${API_BASE_URL}/datasets/${id}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<DatasetDetail>(res);
  }

  async getDatasetPreview(id: string, limit = 50): Promise<DatasetPreview> {
    const res = await fetch(`${API_BASE_URL}/datasets/${id}/preview?limit=${limit}`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<DatasetPreview>(res);
  }

  async getDatasetProfile(id: string): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/datasets/${id}/profile`, {
      headers: this.getHeaders(),
    });
    return this.handleResponse<any>(res);
  }

  async updateColumn(
    datasetId: string,
    columnId: string,
    data: { semantic_type?: string; description?: string }
  ): Promise<DatasetColumn> {
    const res = await fetch(`${API_BASE_URL}/datasets/${datasetId}/columns/${columnId}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<DatasetColumn>(res);
  }

  async previewCleaning(datasetId: string, config: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/datasets/${datasetId}/clean/preview`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(config),
    });
    return this.handleResponse<any>(res);
  }

  async applyCleaning(datasetId: string, config: any): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/datasets/${datasetId}/clean/apply`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(config),
    });
    return this.handleResponse<any>(res);
  }

  async deleteDataset(id: string): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/datasets/${id}`, {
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
