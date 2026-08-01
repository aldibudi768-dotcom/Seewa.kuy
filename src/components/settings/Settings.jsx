import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useDarkMode } from "../../contexts/DarkModeContext";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  User,
  Lock,
  Bell,
  Moon,
  Sun,
  Save,
  Monitor,
  Globe,
  Database,
  LogOut,
  CheckCircle,
  AlertCircle,
  Settings as SettingsIcon,
  Shield,
  Clock,
} from "lucide-react";

const Settings = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [activeTab, setActiveTab] = useState("profile");
  const [notifications, setNotifications] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  const [profileForm, setProfileForm] = useState({
    nama: user?.nama || "",
    email: user?.email || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setMessage({ type: "success", text: "✅ Profil berhasil diperbarui!" });
    } catch {
      setMessage({ type: "error", text: "❌ Gagal memperbarui profil" });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setMessage({ type: "error", text: "❌ Konfirmasi password tidak sesuai" });
      return;
    }
    if (passwordForm.new_password.length < 6) {
      setMessage({ type: "error", text: "❌ Password minimal 6 karakter" });
      return;
    }
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setMessage({ type: "success", text: "✅ Password berhasil diubah!" });
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch {
      setMessage({ type: "error", text: "❌ Gagal mengubah password" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Yakin ingin logout?")) {
      logout();
      window.location.href = "/login";
    }
  };

  const tabs = [
    { id: "profile", label: "Profil", icon: User },
    { id: "password", label: "Keamanan", icon: Lock },
    { id: "preferences", label: "Preferensi", icon: Monitor },
    { id: "system", label: "Sistem", icon: Database },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-100 rounded-xl">
            <SettingsIcon className="h-7 w-7 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Pengaturan</h1>
            <p className="text-sm text-gray-500">
              Kelola profil, keamanan, dan preferensi aplikasi
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="flex overflow-x-auto border-b border-gray-200 bg-gray-50/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setMessage({ type: "", text: "" });
              }}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-all whitespace-nowrap border-b-2 ${
                activeTab === tab.id
                  ? "border-purple-600 text-purple-600 bg-white"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="p-6">
          {message.text && (
            <div
              className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
                message.type === "success"
                  ? "bg-green-50 border border-green-200 text-green-700"
                  : "bg-red-50 border border-red-200 text-red-700"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <User className="h-5 w-5 text-purple-600" /> Profil User
              </h3>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Nama Lengkap
                  </label>
                  <Input
                    value={profileForm.nama}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, nama: e.target.value })
                    }
                    className="border-gray-300 focus:ring-purple-500 focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                    className="border-gray-300 focus:ring-purple-500 focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Role
                  </label>
                  <Input
                    value={user?.role?.replace("_", " ")}
                    disabled
                    className="bg-gray-100 border-gray-200 text-gray-600 cursor-not-allowed"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-purple-600 hover:bg-purple-700 text-white shadow-md"
                >
                  <Save className="h-4 w-4 mr-2" />{" "}
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </form>
            </div>
          )}

          {activeTab === "password" && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <Lock className="h-5 w-5 text-red-600" /> Ubah Password
              </h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Password Saat Ini
                  </label>
                  <Input
                    type="password"
                    placeholder="Masukkan password lama"
                    value={passwordForm.current_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        current_password: e.target.value,
                      })
                    }
                    className="border-gray-300 focus:ring-red-500 focus:border-red-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Password Baru
                  </label>
                  <Input
                    type="password"
                    placeholder="Minimal 6 karakter"
                    value={passwordForm.new_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        new_password: e.target.value,
                      })
                    }
                    className="border-gray-300 focus:ring-red-500 focus:border-red-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">
                    Konfirmasi Password
                  </label>
                  <Input
                    type="password"
                    placeholder="Ulangi password baru"
                    value={passwordForm.confirm_password}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirm_password: e.target.value,
                      })
                    }
                    className="border-gray-300 focus:ring-red-500 focus:border-red-500"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white shadow-md"
                >
                  <Lock className="h-4 w-4 mr-2" />{" "}
                  {loading ? "Memproses..." : "Ubah Password"}
                </Button>
              </form>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <Monitor className="h-5 w-5 text-blue-600" /> Preferensi Aplikasi
              </h3>
              <div className="space-y-4">
                {/* 🔥 DARK MODE TOGGLE */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    {darkMode ? (
                      <Moon className="h-5 w-5 text-blue-600" />
                    ) : (
                      <Sun className="h-5 w-5 text-yellow-600" />
                    )}
                    <div>
                      <p className="font-medium text-gray-700">Mode Gelap</p>
                      <p className="text-xs text-gray-400">
                        Tampilan malam hari yang nyaman
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      darkMode ? "bg-blue-600" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                        darkMode ? "translate-x-6" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Notifikasi */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <Bell className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="font-medium text-gray-700">Notifikasi</p>
                      <p className="text-xs text-gray-400">
                        Pemberitahuan sistem real-time
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNotifications(!notifications)}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      notifications ? "bg-purple-600" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                        notifications ? "translate-x-6" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Two Factor */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-700">
                        Verifikasi 2 Langkah
                      </p>
                      <p className="text-xs text-gray-400">
                        Keamanan tambahan untuk akun
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setTwoFactor(!twoFactor)}
                    className={`w-12 h-6 rounded-full transition-colors ${
                      twoFactor ? "bg-green-600" : "bg-gray-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                        twoFactor ? "translate-x-6" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Bahasa */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-indigo-600" />
                    <div>
                      <p className="font-medium text-gray-700">Bahasa</p>
                      <p className="text-xs text-gray-400">Indonesia</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-500">ID</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "system" && (
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <Database className="h-5 w-5 text-gray-600" /> Informasi Sistem
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-400">Aplikasi</p>
                  <p className="font-medium text-gray-800">POS Rental System</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-400">Versi</p>
                  <p className="font-medium text-gray-800">v1.0.0</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-400">Environment</p>
                  <p className="font-medium text-gray-800">Development</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="text-xs text-gray-400">User Login</p>
                  <p className="font-medium text-gray-800 truncate">
                    {user?.email}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 col-span-2">
                  <p className="text-xs text-gray-400">Hak Akses</p>
                  <p className="font-medium text-gray-800 capitalize">
                    {user?.role?.replace("_", " ")}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 col-span-2">
                  <p className="text-xs text-gray-400">Login Terakhir</p>
                  <p className="font-medium text-gray-800 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    {new Date().toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200">
                <Button
                  variant="destructive"
                  onClick={handleLogout}
                  className="w-full md:w-auto"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Logout dari Aplikasi
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;