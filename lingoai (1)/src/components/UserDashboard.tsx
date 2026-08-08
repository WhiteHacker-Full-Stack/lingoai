import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LogOut, 
  User as UserIcon, 
  CreditCard, 
  ChevronRight,
  ShieldCheck,
  Clock,
  Languages
} from "lucide-react";
import ModuleSelector from "./ModuleSelector";
import ModuleContainer from "./ModuleContainer";
import SpeakingModule from "./SpeakingModule";
import ListeningModule from "./ListeningModule";
import VideoModule from "./VideoModule";
import { useLanguage, useTranslation } from "../lib/LanguageContext";
import { userApi } from "../lib/api";
import type { UserProfile } from "../lib/types";

export default function UserDashboard({
  user,
  profile: initialProfile,
  onLogout,
  onProfileChange,
}: {
  user: any;
  profile: UserProfile;
  onLogout: () => void;
  onProfileChange: (profile: UserProfile) => void;
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const { language, toggleLanguage } = useLanguage();
  const t = useTranslation();

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    let isMounted = true;

    const refreshProfile = async () => {
      try {
        const nextProfile = await userApi.getProfile();
        if (isMounted) {
          setProfile(nextProfile);
          onProfileChange(nextProfile);
        }
      } catch (error) {
        console.error("Failed to refresh profile:", error);
      }
    };

    const intervalId = window.setInterval(refreshProfile, 15000);
    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [onProfileChange]);

  if (!profile.isVerified) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass max-w-md w-full p-8 rounded-2xl text-center"
        >
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Verification Pending</h2>
          <p className="text-slate-500 mb-6">
            Your account is currently being reviewed by our team. We will contact you at 
            <span className="font-semibold text-primary"> {profile.phoneNumber}</span> shortly.
          </p>
          <div className="space-y-4">
            <div className="p-4 bg-slate-100 rounded-xl text-left">
              <p className="text-sm font-medium text-slate-600 mb-1 uppercase tracking-wider">Your Details</p>
              <p className="text-slate-800 font-semibold">{profile.firstName} {profile.lastName}</p>
              <p className="text-slate-500 text-sm">@{profile.username}</p>
            </div>
            <button onClick={onLogout} className="btn-secondary w-full flex items-center justify-center gap-2">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (profile.subscriptionStatus !== "active") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass max-w-md w-full p-8 rounded-2xl text-center"
        >
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Subscription Required</h2>
          <p className="text-slate-500 mb-6">
            Your account is verified! Your Special ID is: 
            <span className="block text-2xl font-mono font-bold text-primary mt-2">{profile.specialId}</span>
          </p>
          <p className="text-sm text-slate-500 mb-6">
            Please contact the administrator and provide your Special ID to pay for your monthly subscription.
          </p>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="p-4 border border-slate-200 rounded-xl text-left hover:border-primary transition-colors cursor-pointer group">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">Standard Plan</p>
                    <p className="text-xs text-slate-500">AI + Full Features</p>
                  </div>
                  <p className="text-primary font-bold">59,000 UZS</p>
                </div>
              </div>
            </div>
            <button onClick={onLogout} className="btn-secondary w-full flex items-center justify-center gap-2">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold">L</div>
          <div>
            <h1 className="font-bold text-slate-800">LingoAI</h1>
            <p className="text-xs text-slate-500">{t("welcome")}, {profile.firstName}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-bold text-slate-700 transition-colors"
          >
            <Languages className="w-3 h-3" /> {language.toUpperCase()}
          </button>
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
            <ShieldCheck className="w-3 h-3" /> {t("activeSubscription")}
          </div>
          <button onClick={onLogout} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {!activeModule ? (
            <ModuleSelector onSelect={setActiveModule} level={profile.level} />
          ) : (
            <motion.div
              key="module-content"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <button 
                onClick={() => setActiveModule(null)}
                className="mb-6 flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-medium"
              >
                <ChevronRight className="w-4 h-4 rotate-180" /> {t("backToDashboard")}
              </button>
              <div className="glass p-8 rounded-2xl min-h-[600px]">
                {activeModule.includes('speak') || activeModule.includes('shadow') ? (
                  <SpeakingModule 
                    moduleId={activeModule} 
                    level={profile.level} 
                    userId={user.id} 
                    onBack={() => setActiveModule(null)} 
                  />
                ) : activeModule.includes('listen') || activeModule.includes('audio') ? (
                  <ListeningModule 
                    moduleId={activeModule} 
                    level={profile.level} 
                    userId={user.id} 
                    onBack={() => setActiveModule(null)} 
                  />
                ) : activeModule.includes('video') ? (
                  <VideoModule 
                    level={profile.level} 
                    onBack={() => setActiveModule(null)} 
                  />
                ) : (
                  <ModuleContainer 
                    moduleId={activeModule} 
                    level={profile.level} 
                    userId={user.id} 
                    onBack={() => setActiveModule(null)} 
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
