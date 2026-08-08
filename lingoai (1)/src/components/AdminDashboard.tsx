import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  ShieldCheck, 
  ShieldAlert, 
  CreditCard, 
  Search, 
  LogOut, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  UserPlus, 
  Phone,
  Mail,
  Calendar,
  GraduationCap,
  ChevronRight,
  User as UserIcon,
  Clock,
  Music4,
  PlusCircle
} from "lucide-react";
import { adminApi } from "../lib/api";
import type { LearningContent, UserProfile } from "../lib/types";

export default function AdminDashboard({
  user,
  profile,
  onLogout,
}: {
  user: any;
  profile: UserProfile;
  onLogout: () => void;
}) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "subscriptions">("all");
  const [contentItems, setContentItems] = useState<LearningContent[]>([]);
  const [contentForm, setContentForm] = useState({
    moduleId: "audio_text",
    title: "",
    instructions: "",
    transcript: "",
    explanation: "",
    audioUrl: "",
    level: "Beginner",
  });

  useEffect(() => {
    let isMounted = true;

    const loadUsers = async () => {
      try {
        const usersData = await adminApi.listUsers();
        if (isMounted) {
          setUsers(usersData);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadUsers();
    const intervalId = window.setInterval(loadUsers, 15000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadContent = async () => {
      try {
        const items = await adminApi.listLearningContent();
        if (isMounted) {
          setContentItems(items);
        }
      } finally {
        if (isMounted) {
          setContentLoading(false);
        }
      }
    };

    loadContent();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleVerify = async (userId: string, isVerified: boolean) => {
    const updatedUser = await adminApi.updateVerification(userId, isVerified);
    setUsers((currentUsers) => currentUsers.map((entry) => entry.id === userId ? updatedUser : entry));
  };

  const handleSubscription = async (userId: string, status: "active" | "none") => {
    const updatedUser = await adminApi.updateSubscription(userId, status);
    setUsers((currentUsers) => currentUsers.map((entry) => entry.id === userId ? updatedUser : entry));
  };

  const handleDelete = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      await adminApi.deleteUser(userId);
      setUsers((currentUsers) => currentUsers.filter((entry) => entry.id !== userId));
    }
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    const item = await adminApi.createLearningContent(contentForm);
    setContentItems((currentItems) => [item, ...currentItems]);
    setContentForm({
      moduleId: "audio_text",
      title: "",
      instructions: "",
      transcript: "",
      explanation: "",
      audioUrl: "",
      level: "Beginner",
    });
  };

  const handleDeleteContent = async (contentId: string) => {
    await adminApi.deleteLearningContent(contentId);
    setContentItems((currentItems) => currentItems.filter((item) => item.id !== contentId));
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phoneNumber?.includes(searchTerm);
    
    if (activeTab === "pending") return matchesSearch && !u.isVerified;
    if (activeTab === "subscriptions") return matchesSearch && u.isVerified && u.subscriptionStatus !== "active";
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="glass sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">A</div>
          <div>
            <h1 className="font-bold text-slate-800">Admin Console</h1>
            <p className="text-xs text-slate-500">Signed in as {profile.email}</p>
          </div>
        </div>
        <button onClick={onLogout} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
          <LogOut className="w-5 h-5" />
        </button>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-blue-100 rounded-xl"><Users className="w-6 h-6 text-blue-600" /></div>
              <h3 className="font-bold text-slate-800">Total Users</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900">{users.length}</p>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-amber-100 rounded-xl"><Clock className="w-6 h-6 text-amber-600" /></div>
              <h3 className="font-bold text-slate-800">Pending Verification</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900">{users.filter(u => !u.isVerified).length}</p>
          </div>
          <div className="glass p-6 rounded-2xl">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-green-100 rounded-xl"><CreditCard className="w-6 h-6 text-green-600" /></div>
              <h3 className="font-bold text-slate-800">Active Subscriptions</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900">{users.filter(u => u.subscriptionStatus === "active").length}</p>
          </div>
        </div>

        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-2">
              <button 
                onClick={() => setActiveTab("all")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === "all" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                All Users
              </button>
              <button 
                onClick={() => setActiveTab("pending")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === "pending" ? "bg-amber-500 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                Pending
              </button>
              <button 
                onClick={() => setActiveTab("subscriptions")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === "subscriptions" ? "bg-green-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                Subscriptions
              </button>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                className="input-field pl-10"
                placeholder="Search users..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Level</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Subscription</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <AnimatePresence>
                  {filteredUsers.map((u) => (
                    <motion.tr 
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
                            <UserIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{u.firstName} {u.lastName}</p>
                            <p className="text-xs text-slate-500">@{u.username}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="text-sm flex items-center gap-2 text-slate-600"><Phone className="w-3 h-3" /> {u.phoneNumber}</p>
                          <p className="text-xs text-slate-400">Age: {u.age}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          u.level === "Beginner" ? "bg-blue-100 text-blue-700" :
                          u.level === "Intermediate" ? "bg-purple-100 text-purple-700" :
                          "bg-orange-100 text-orange-700"
                        }`}>
                          {u.level}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {u.isVerified ? (
                          <div className="flex items-center gap-1 text-green-600 text-xs font-bold">
                            <CheckCircle className="w-4 h-4" /> Verified
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                            <Clock className="w-4 h-4" /> Pending
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {u.subscriptionStatus === "active" ? (
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-green-600">Active</p>
                            <p className="text-[10px] text-slate-400">Expires: {u.subscriptionExpiry ? new Date(u.subscriptionExpiry).toLocaleDateString() : "N/A"}</p>
                          </div>
                        ) : (
                          <p className="text-xs font-bold text-slate-400">Inactive</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {!u.isVerified ? (
                            <button 
                              onClick={() => handleVerify(u.id, true)}
                              className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                              title="Verify User"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleVerify(u.id, false)}
                              className="p-2 bg-amber-100 text-amber-600 rounded-lg hover:bg-amber-200 transition-colors"
                              title="Unverify User"
                            >
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                          )}
                          
                          {u.isVerified && (
                            u.subscriptionStatus === "active" ? (
                              <button 
                                onClick={() => handleSubscription(u.id, "none")}
                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                                title="Cancel Subscription"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleSubscription(u.id, "active")}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                title="Activate Subscription"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            )
                          )}
                          
                          {u.id !== user.id && (
                            <button 
                              onClick={() => handleDelete(u.id)}
                              className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-red-100 hover:text-red-600 transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6 mt-8">
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-indigo-100 rounded-xl"><PlusCircle className="w-6 h-6 text-indigo-600" /></div>
              <div>
                <h3 className="font-bold text-slate-800">Listening Content</h3>
                <p className="text-sm text-slate-500">Add audio for modules like Audio matnga.</p>
              </div>
            </div>

            <form onSubmit={handleCreateContent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select className="input-field" value={contentForm.moduleId} onChange={(e) => setContentForm({ ...contentForm, moduleId: e.target.value })}>
                <option value="audio_text">Audio matnga</option>
                <option value="gap_fill">Gap filling</option>
                <option value="shadowing_listen">Shadowing</option>
              </select>
              <select className="input-field" value={contentForm.level} onChange={(e) => setContentForm({ ...contentForm, level: e.target.value })}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
              <input className="input-field md:col-span-2" placeholder="Content title" value={contentForm.title} onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })} required />
              <input className="input-field md:col-span-2" placeholder="Public audio URL (mp3, wav, etc.)" value={contentForm.audioUrl} onChange={(e) => setContentForm({ ...contentForm, audioUrl: e.target.value })} required />
              <textarea className="input-field md:col-span-2 min-h-24" placeholder="Instructions shown to the user" value={contentForm.instructions} onChange={(e) => setContentForm({ ...contentForm, instructions: e.target.value })} />
              <textarea className="input-field md:col-span-2 min-h-28" placeholder="Correct transcript / answer" value={contentForm.transcript} onChange={(e) => setContentForm({ ...contentForm, transcript: e.target.value })} required />
              <textarea className="input-field md:col-span-2 min-h-24" placeholder="Optional explanation or feedback" value={contentForm.explanation} onChange={(e) => setContentForm({ ...contentForm, explanation: e.target.value })} />
              <button type="submit" className="btn-primary md:col-span-2 flex items-center justify-center gap-2">
                <PlusCircle className="w-4 h-4" /> Save Listening Content
              </button>
            </form>
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-xl"><Music4 className="w-6 h-6 text-blue-600" /></div>
              <div>
                <h3 className="font-bold text-slate-800">Saved Audio Items</h3>
                <p className="text-sm text-slate-500">Students will use these inside listening submenus.</p>
              </div>
            </div>
            <div className="p-4 space-y-3 max-h-[600px] overflow-auto">
              {contentLoading ? (
                <p className="text-slate-500">Loading content...</p>
              ) : contentItems.length === 0 ? (
                <p className="text-slate-500">No listening content has been added yet.</p>
              ) : (
                contentItems.map((item) => (
                  <div key={item.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.moduleId} • {item.level}</p>
                      </div>
                      <button onClick={() => handleDeleteContent(item.id)} className="p-2 bg-slate-100 text-slate-400 rounded-lg hover:bg-red-100 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.instructions && <p className="text-sm text-slate-600">{item.instructions}</p>}
                    <audio controls className="w-full">
                      <source src={item.audioUrl} />
                    </audio>
                    <p className="text-xs text-slate-500 line-clamp-3">Transcript: {item.transcript}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
