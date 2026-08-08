import type { AuthSession, LearningContent, UserProfile } from "./types";

const AUTH_STORAGE_KEY = "lingoai.authToken";

type RegisterInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  age: number;
  level: string;
  phoneNumber: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type ProgressInput = {
  moduleId: string;
  score: number;
};

type LearningContentInput = {
  moduleId: string;
  title: string;
  instructions?: string;
  transcript: string;
  explanation?: string;
  audioUrl: string;
  level: string;
  isActive?: boolean;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers || {});

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(path, {
    ...init,
    headers,
  });

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error || "Request failed.";
    if (response.status === 401) {
      clearAuthSession();
    }
    throw new Error(message);
  }

  return payload as T;
}

function persistSession(session: AuthSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, session.token);
}

export function getStoredToken() {
  return localStorage.getItem(AUTH_STORAGE_KEY);
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export const authApi = {
  async register(input: RegisterInput): Promise<AuthSession> {
    const session = await request<AuthSession>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
    persistSession(session);
    return session;
  },

  async login(input: LoginInput): Promise<AuthSession> {
    const session = await request<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
    persistSession(session);
    return session;
  },

  async me(): Promise<UserProfile> {
    const response = await request<{ user: UserProfile }>("/api/auth/me");
    return response.user;
  },
};

export const userApi = {
  async getProfile(): Promise<UserProfile> {
    const response = await request<{ user: UserProfile }>("/api/users/me");
    return response.user;
  },

  async saveProgress(input: ProgressInput) {
    return request<{ progress: unknown }>("/api/progress", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  async listLearningContent(moduleId: string, level: string): Promise<LearningContent[]> {
    const query = new URLSearchParams({ moduleId, level });
    const response = await request<{ items: LearningContent[] }>(`/api/learning-content?${query.toString()}`);
    return response.items;
  },
};

export const adminApi = {
  async listUsers(): Promise<UserProfile[]> {
    const response = await request<{ users: UserProfile[] }>("/api/admin/users");
    return response.users;
  },

  async updateVerification(userId: string, isVerified: boolean): Promise<UserProfile> {
    const response = await request<{ user: UserProfile }>(`/api/admin/users/${userId}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ isVerified }),
    });
    return response.user;
  },

  async updateSubscription(userId: string, status: "active" | "none"): Promise<UserProfile> {
    const response = await request<{ user: UserProfile }>(`/api/admin/users/${userId}/subscription`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return response.user;
  },

  async deleteUser(userId: string) {
    return request<void>(`/api/admin/users/${userId}`, {
      method: "DELETE",
    });
  },

  async listLearningContent(): Promise<LearningContent[]> {
    const response = await request<{ items: LearningContent[] }>("/api/admin/learning-content");
    return response.items;
  },

  async createLearningContent(input: LearningContentInput): Promise<LearningContent> {
    const response = await request<{ item: LearningContent }>("/api/admin/learning-content", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return response.item;
  },

  async deleteLearningContent(contentId: string) {
    return request<void>(`/api/admin/learning-content/${contentId}`, {
      method: "DELETE",
    });
  },
};
