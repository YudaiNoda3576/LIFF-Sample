const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface User {
  id: number;
  line_user_id: string;
  display_name: string;
  picture_url: string;
}

export interface Todo {
  id: number;
  user_id: number;
  title: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export const api = {
  async login(idToken: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: idToken })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Login failed (${response.status}): ${JSON.stringify(errorData)}`);
    }

    return response.json();
  },

  async getTodos(token: string): Promise<Todo[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/todos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch todos');
    }

    return response.json();
  },

  async createTodo(token: string, title: string): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/api/v1/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ todo: { title, completed: false } })
    });

    if (!response.ok) {
      throw new Error('Failed to create todo');
    }

    return response.json();
  },

  async updateTodo(token: string, id: number, data: { title?: string; completed?: boolean }): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/api/v1/todos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ todo: data })
    });

    if (!response.ok) {
      throw new Error('Failed to update todo');
    }

    return response.json();
  },

  async deleteTodo(token: string, id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/v1/todos/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      throw new Error('Failed to delete todo');
    }
  }
};
