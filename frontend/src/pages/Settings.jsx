import { useState, useEffect } from "react";
import { Settings, Languages, Bell, Shield, Save } from "lucide-react";
import api from "../api/axios";

function SettingsPage() {
  const [language, setLanguage] = useState("English");
  const [notifications, setNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get("/api/settings/");

        setLanguage(response.data.preferred_language || "English");
        setNotifications(response.data.notifications ?? true);
      } catch (err) {
        setError("Unable to load settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/api/settings/update", {
        preferred_language: language,
        notifications: notifications,
      });

      setLanguage(response.data.preferred_language);
      setNotifications(response.data.notifications);
      setMessage("Settings saved successfully!");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : typeof detail === "string"
            ? detail
            : "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center px-6 text-white">
        <p className="text-2xl md:text-3xl font-extrabold text-white">
          Loading settings...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full h-full min-w-0 px-6 md:px-8 py-4 text-white flex flex-col justify-center overflow-hidden">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-4">
        {/* Page Heading */}
        <section className="text-center">
          <h1 className="text-4xl md:text-[46px] font-black tracking-tight leading-none text-white">
            Settings
          </h1>
          <p className="text-lg md:text-2xl text-slate-200 font-semibold mt-1.5">
            Manage your application preferences.
          </p>
        </section>

        {/* Big Vertical Centered Settings Card */}
        <section className="w-full rounded-2xl border border-slate-700/80 bg-[#0b1322] p-7 md:p-9 shadow-lg shadow-black/25 flex flex-col gap-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
              <Settings size={28} />
            </div>
            <div>
              <h2 className="text-2xl md:text-[30px] font-black tracking-tight text-white leading-tight">
                General Settings
              </h2>
              <p className="text-base md:text-lg text-slate-300 font-medium">
                Configure your default language, alerts, and account security
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="default-language"
              className="flex items-center gap-2.5 text-lg md:text-[22px] font-black text-white"
            >
              <Languages className="text-cyan-400 shrink-0" size={24} />
              <span>Default Language</span>
            </label>

            <select
              id="default-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-[#121d31] border border-slate-700 rounded-xl px-5 py-4 text-xl md:text-2xl font-bold text-white outline-none focus:border-cyan-400 transition"
            >
              <option className="bg-[#0b1322] text-white">English</option>
              <option className="bg-[#0b1322] text-white">Telugu</option>
              <option className="bg-[#0b1322] text-white">Hindi</option>
              <option className="bg-[#0b1322] text-white">Tamil</option>
              <option className="bg-[#0b1322] text-white">Kannada</option>
              <option className="bg-[#0b1322] text-white">Malayalam</option>
            </select>
          </div>

          <label className="flex items-center justify-between gap-4 bg-[#0e182b] border border-slate-700/80 p-5 rounded-2xl cursor-pointer hover:border-slate-600 transition">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                <Bell size={24} />
              </div>
              <div className="min-w-0">
                <p className="text-xl md:text-2xl font-extrabold text-white">
                  Notifications
                </p>
                <p className="text-base md:text-lg text-slate-200 font-medium">
                  Enable application notifications
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="w-7 h-7 shrink-0 accent-cyan-400 cursor-pointer"
            />
          </label>

          <div className="flex items-center gap-4 bg-[#0e182b] border border-slate-700/80 p-5 rounded-2xl">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Shield size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-xl md:text-2xl font-extrabold text-white">
                Account Security
              </p>
              <p className="text-base md:text-lg text-slate-200 font-medium">
                Your account is protected with JWT authentication.
              </p>
            </div>
          </div>

          {message && (
            <p className="text-emerald-300 text-lg md:text-xl font-extrabold">
              {message}
            </p>
          )}

          {error && (
            <p className="text-red-300 text-lg md:text-xl font-extrabold">
              {error}
            </p>
          )}

          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full sm:w-auto bg-gradient-to-r from-[#0e7c8b] via-[#1c59ab] to-[#322ba1] hover:brightness-110 disabled:opacity-50 px-8 py-4 rounded-xl text-xl md:text-2xl font-black text-white flex items-center justify-center gap-3 shadow-md transition"
            >
              <Save size={24} />
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SettingsPage;