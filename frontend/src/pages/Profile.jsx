import { useState, useEffect } from "react";
import { User, Mail, Languages, Save } from "lucide-react";
import api from "../api/axios";

function Profile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/profile/");

        setName(response.data.name || "");
        setEmail(response.data.email || "");
        setLanguage(response.data.preferred_language || "English");
      } catch (err) {
        setError("Unable to load profile information.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/api/profile/update", {
        name: name,
        preferred_language: language,
      });

      setName(response.data.name);
      setEmail(response.data.email);
      setLanguage(response.data.preferred_language);

      setMessage("Profile updated successfully!");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : typeof detail === "string"
            ? detail
            : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center px-6 text-white">
        <p className="text-2xl md:text-3xl font-extrabold text-white">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full h-full min-w-0 px-6 md:px-8 py-4 text-white flex flex-col justify-center overflow-hidden">
      <div className="w-full max-w-full flex flex-col gap-4">
        {/* Page Heading */}
        <section>
          <h1 className="text-4xl md:text-[48px] font-black tracking-tight leading-none text-white">
            My Profile
          </h1>
          <p className="text-lg md:text-2xl text-slate-200 font-semibold mt-1.5">
            View and update your personal information.
          </p>
        </section>

        {/* Full-Width Centered Profile Card */}
        <section className="w-full rounded-2xl border border-slate-600/80 bg-[#101c31] p-7 md:p-9 shadow-xl shadow-black/30 flex flex-col gap-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-700/80">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <User size={30} />
            </div>
            <div>
              <h2 className="text-2xl md:text-[32px] font-black tracking-tight text-white leading-tight">
                Profile Information
              </h2>
              <p className="text-base md:text-xl text-slate-200 font-medium">
                Manage your account name and preferred workspace language
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="profile-name"
                className="text-lg md:text-[22px] font-black text-white"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-[#182844] border border-slate-600 rounded-xl px-5 py-4 text-xl md:text-[24px] font-bold text-white placeholder:text-slate-300 outline-none focus:border-cyan-400 transition"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="profile-email"
                className="text-lg md:text-[22px] font-black text-white"
              >
                Email Address
              </label>
              <div className="flex items-center gap-3.5 bg-[#182844] border border-slate-600/90 rounded-xl px-5 py-4">
                <Mail className="text-cyan-300 shrink-0" size={25} />
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  readOnly
                  className="bg-transparent flex-1 outline-none text-xl md:text-[24px] font-bold text-slate-100 truncate"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="profile-language"
              className="text-lg md:text-[22px] font-black text-white"
            >
              Preferred Language
            </label>

            <div className="flex items-center gap-3.5 bg-[#182844] border border-slate-600 rounded-xl px-5 py-4 focus-within:border-cyan-400 transition">
              <Languages className="text-cyan-300 shrink-0" size={26} />
              <select
                id="profile-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent flex-1 outline-none text-xl md:text-[24px] font-bold text-white"
              >
                <option className="bg-[#101c31] text-white">English</option>
                <option className="bg-[#101c31] text-white">Telugu</option>
                <option className="bg-[#101c31] text-white">Hindi</option>
                <option className="bg-[#101c31] text-white">Tamil</option>
                <option className="bg-[#101c31] text-white">Kannada</option>
                <option className="bg-[#101c31] text-white">Malayalam</option>
              </select>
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
              className="w-full sm:w-auto bg-gradient-to-r from-[#0e7c8b] via-[#1c59ab] to-[#322ba1] hover:brightness-110 disabled:opacity-50 px-9 py-4 rounded-xl text-xl md:text-[24px] font-black text-white flex items-center justify-center gap-3 shadow-md transition"
            >
              <Save size={25} />
              <span>{saving ? "Saving..." : "Save Profile"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Profile;