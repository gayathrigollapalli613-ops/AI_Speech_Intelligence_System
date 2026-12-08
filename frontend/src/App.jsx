
import {
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Mic,
  Volume2,
  History,
  User,
  Settings,
  LogOut,
  UserCircle,
} from "lucide-react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SpeechToText from "./pages/SpeechToText";
import TextToSpeech from "./pages/TextToSpeech";
import HistoryPage from "./pages/History";
import Profile from "./pages/Profile";
import SettingsPage from "./pages/Settings";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access_token");
  return token ? children : <Navigate to="/login" replace />;
}

function AppLayout() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Home", path: "/", icon: LayoutDashboard },
    { name: "Speech to Text", path: "/speech-to-text", icon: Mic },
    { name: "Text to Speech", path: "/text-to-speech", icon: Volume2 },
    { name: "My History", path: "/history", icon: History },
    { name: "My Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-[#070d19] text-white">

      {/* Sidebar */}
      <aside className="w-[310px] shrink-0 flex flex-col border-r border-slate-800 bg-[#0b1424] px-6 py-8">

        {/* Brand */}
        <div className="mb-10 px-1">
          <div className="flex items-center gap-3">
            <div className="h-[68px] w-[68px] shrink-0 rounded-2xl border border-cyan-400/40 bg-cyan-500/15 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-950/30">
              <Mic size={40} strokeWidth={2.2} />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-[23px] leading-tight font-black tracking-tight whitespace-nowrap">
                AI Speech System
              </h1>

              <p className="mt-2 text-[11px] font-extrabold tracking-[0.10em] text-cyan-400 whitespace-nowrap">
                INTELLIGENT WORKSPACE
              </p>
            </div>
          </div>

          <div className="mt-6 h-px w-full bg-gradient-to-r from-cyan-400/40 via-slate-700 to-transparent" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-4">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-5 rounded-2xl border px-5 py-[17px] text-[19px] font-extrabold transition-all duration-200 ${
                    isActive
                      ? "bg-cyan-500/15 text-cyan-300 border-cyan-400/40 shadow-lg shadow-cyan-950/20"
                      : "text-slate-300 border-slate-700/80 bg-[#101d30] hover:bg-slate-800 hover:border-cyan-400/40 hover:text-white"
                  }`
                }
              >
                <Icon size={28} strokeWidth={2.3} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* My Account */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="mb-3 flex items-center gap-5 rounded-2xl border border-cyan-400/25 bg-cyan-500/10 px-5 py-[17px] text-[19px] font-extrabold text-cyan-200 transition hover:bg-cyan-500/20 hover:border-cyan-400/50"
        >
          <UserCircle size={28} strokeWidth={2.3} />
          My Account
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-5 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-5 py-[17px] text-[19px] font-extrabold text-rose-300 transition hover:bg-rose-500/20 hover:border-rose-400/40"
        >
          <LogOut size={28} strokeWidth={2.3} />
          Logout
        </button>

      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/speech-to-text" element={<SpeechToText />} />
            <Route path="/text-to-speech" element={<TextToSpeech />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
