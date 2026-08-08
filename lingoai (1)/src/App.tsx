import { useEffect, useState } from "react";
import Auth from "./components/Auth";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import { Loader2 } from "lucide-react";
import { authApi, clearAuthSession, getStoredToken } from "./lib/api";
import type { AuthSession, UserProfile } from "./lib/types";

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isDemoMode = localStorage.getItem("demoMode") === "true";
    if (isDemoMode) {
      setProfile({
        id: "demo-user",
        email: "demo@example.com",
        firstName: "Demo",
        lastName: "User",
        username: "demouser",
        age: 20,
        level: "Beginner",
        phoneNumber: "+998 90 000 00 00",
        role: "user",
        isVerified: true,
        subscriptionStatus: "active",
        specialId: "Lingo-DEMO01",
        subscriptionExpiry: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setSession(null);
      setLoading(false);
      return;
    }

    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    authApi.me()
      .then((currentUser) => {
        setSession({ token, user: currentUser });
        setProfile(currentUser);
      })
      .catch(() => {
        clearAuthSession();
        setSession(null);
        setProfile(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleAuthSuccess = (nextSession: AuthSession) => {
    localStorage.removeItem("demoMode");
    setSession(nextSession);
    setProfile(nextSession.user);
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setProfile(null);
  };

  const handleProfileChange = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    setSession((currentSession) => {
      if (!currentSession) {
        return currentSession;
      }

      return {
        ...currentSession,
        user: nextProfile,
      };
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  const user = profile
    ? {
        id: profile.id,
        uid: profile.id,
        email: profile.email,
      }
    : null;

  if (!profile || !user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  if (profile?.role === "admin") {
    return <AdminDashboard user={user} profile={profile} onLogout={handleLogout} />;
  }

  return <UserDashboard user={user} profile={profile} onLogout={handleLogout} onProfileChange={handleProfileChange} />;
}
