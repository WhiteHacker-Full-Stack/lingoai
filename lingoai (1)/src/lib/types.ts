export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  age: number;
  level: string;
  phoneNumber: string;
  isVerified: boolean;
  specialId: string | null;
  subscriptionStatus: "active" | "none";
  subscriptionExpiry: string | null;
  role: "admin" | "user";
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}

export interface LearningContent {
  id: string;
  moduleId: string;
  title: string;
  instructions: string | null;
  transcript: string;
  explanation: string | null;
  audioUrl: string;
  level: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
