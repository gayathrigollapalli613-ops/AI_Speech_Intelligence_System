import { useState } from "react";
import {
  Mic,
  Volume2,
  ArrowUpRight,
  Languages,
  Sparkles,
  Globe2,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] = useState("English");

  const languages = [
    { name: "English", code: "EN", flag: "🇬🇧" },
    { name: "Telugu", code: "TE", flag: "🇮🇳" },
    { name: "Hindi", code: "HI", flag: "🇮🇳" },
    { name: "Tamil", code: "TA", flag: "🇮🇳" },
    { name: "Kannada", code: "KN", flag: "🇮🇳" },
  ];

  const openModule = (path) => {
    navigate(path, {
      state: { selectedLanguage: selectedLang },
    });
  };

  return (
    <div className="w-full h-full min-h-0 min-w-0 px-5 md:px-7 pt-7 md:pt-9 pb-4 text-white overflow-y-auto">
      <div className="w-full flex flex-col gap-4">

        {/* Welcome Header */}
        <section className="shrink-0 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold tracking-[0.2em] uppercase mb-1.5">
              <Sparkles size={15} />
              Intelligent Workspace
            </div>

            <h1 className="text-2xl md:text-[34px] font-black tracking-tight leading-tight">
              Welcome to AI Speech Intelligence System
            </h1>

            <p className="text-slate-300 text-lg md:text-xl font-semibold mt-1">
              Your intelligent workspace for multilingual speech conversion.
            </p>
          </div>

          <div className="hidden sm:flex shrink-0 items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-cyan-200">
              AI System Active
            </span>
          </div>
        </section>

        {/* Hero Banner */}
        <section className="relative shrink-0 overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#075b70] via-[#174b91] to-[#302477] px-5 py-4 md:px-7 md:py-5 shadow-xl shadow-black/25">

          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="absolute right-36 bottom-[-100px] h-56 w-56 rounded-full bg-violet-400/20 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between gap-4">

            <div className="flex-1 min-w-0 max-w-[56%]">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-cyan-100 mb-3">
                <Sparkles size={14} />
                SMART SPEECH TECHNOLOGY
              </div>

              <h2 className="text-xl md:text-[27px] font-black leading-tight">
                Break Language Barriers with AI
              </h2>

              <p className="text-base md:text-lg font-medium text-blue-50/90 leading-relaxed mt-2 max-w-xl">
                Convert speech into text, translate conversations, and
                generate natural-sounding audio with the power of AI.
                Everything you need in one intelligent platform.
              </p>

              <button
                type="button"
                onClick={() => openModule("/speech-to-text")}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-base md:text-lg font-black text-slate-900 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-cyan-50"
              >
                Get Started
                <ArrowRight size={17} />
              </button>
            </div>

            {/* AI Speech Illustration */}
            <div className="hidden lg:flex relative items-center justify-center w-[360px] h-[225px] shrink-0">

              <div className="absolute h-44 w-44 rounded-full bg-cyan-400/15 blur-3xl" />

              <div className="absolute h-40 w-40 rounded-full border border-cyan-300/20" />
              <div className="absolute h-32 w-32 rounded-full border border-cyan-300/30" />
              <div className="absolute h-24 w-24 rounded-full border border-cyan-300/20" />

              {/* Microphone */}
              <div className="relative z-10 mt-2 flex h-22 w-20 items-center justify-center rounded-[38px] border-2 border-cyan-200/70 bg-gradient-to-b from-cyan-300/30 to-blue-700/50 text-cyan-100 shadow-[0_0_35px_rgba(34,211,238,0.35)]">
                <Mic size={44} strokeWidth={1.8} />
              </div>

              {/* Microphone Stand */}
              <div className="absolute bottom-[36px] z-10 h-6 w-11 rounded-b-full border-b-[3px] border-cyan-200/80" />
              <div className="absolute bottom-[30px] z-10 h-[3px] w-14 rounded-full bg-cyan-200/80" />

              {/* Left Sound Waves */}
              <div className="absolute left-[104px] top-[54%] -translate-y-1/2 flex items-center gap-1">
                {[14, 24, 34, 18].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-1 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                  />
                ))}
              </div>

              {/* Right Sound Waves */}
              <div className="absolute right-[104px] top-[54%] -translate-y-1/2 flex items-center gap-1">
                {[18, 34, 24, 14].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-1 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                  />
                ))}
              </div>

              {/* Top Center: 1 Greeting */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded-lg border border-cyan-200/35 bg-[#0c5274]/95 px-3.5 py-1.5 text-xs font-bold text-cyan-100 shadow-lg whitespace-nowrap">
                Hello
              </div>

              {/* 4 Sides Around Mic: Upper-Left, Upper-Right, Lower-Left, Lower-Right */}
              <div className="absolute top-[64px] left-1 rounded-lg border border-blue-200/35 bg-[#174b91]/95 px-3.5 py-1.5 text-xs font-bold text-blue-100 shadow-lg whitespace-nowrap">
                नमस्ते
              </div>

              <div className="absolute top-[64px] right-1 rounded-lg border border-violet-200/35 bg-[#393078]/95 px-3.5 py-1.5 text-xs font-bold text-violet-100 shadow-lg whitespace-nowrap">
                నమస్కారం
              </div>

              <div className="absolute bottom-1 left-7 rounded-lg border border-cyan-200/35 bg-[#0c5274]/95 px-3.5 py-1.5 text-xs font-bold text-cyan-100 shadow-lg whitespace-nowrap">
                ನಮಸ್ಕಾರ
              </div>

              <div className="absolute bottom-1 right-7 rounded-lg border border-emerald-200/35 bg-[#125b53]/95 px-3.5 py-1.5 text-xs font-bold text-emerald-100 shadow-lg whitespace-nowrap">
                வணக்கம்
              </div>

            </div>
          </div>
        </section>

        {/* Explore Features */}
        <section className="shrink-0 mt-2">
          <div className="mb-3">
            <div className="flex items-center gap-2 text-cyan-400 mb-1">
              <Sparkles size={15} />
              <span className="text-xs font-bold tracking-[0.18em]">
                AI POWERED SERVICES
              </span>
            </div>

            <h2 className="text-2xl md:text-2xl font-extrabold tracking-tight">
              Explore Features
            </h2>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

            {/* Speech to Text */}
            <button
              type="button"
              onClick={() => openModule("/speech-to-text")}
              className="group relative overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-[#0d1b2d] to-[#0b1322] p-5 md:p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/70 hover:shadow-xl hover:shadow-cyan-500/15"
            >
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/5 blur-2xl transition-all duration-300 group-hover:bg-cyan-400/15" />

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-xl border border-cyan-400/30 bg-cyan-400/10 flex items-center justify-center text-cyan-400 transition-all duration-300 group-hover:scale-110 group-hover:bg-cyan-400/20">
                    <Mic size={27} />
                  </div>

                  <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold text-cyan-300">
                    STT MODULE
                  </span>
                </div>

                <h3 className="mt-4 text-xl md:text-3xl font-black transition-colors duration-300 group-hover:text-cyan-300">
                  Speech to Text
                </h3>

                <p className="mt-2 max-w-lg text-base md:text-lg leading-relaxed text-slate-300">
                  Upload your audio and transform spoken words into
                  readable text. Translate your transcription into
                  your preferred language.
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-5 py-2.5 font-bold text-lg text-slate-950 shadow-lg shadow-cyan-950/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-cyan-300">
                  Open Speech to Text
                  <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </button>

            {/* Text to Speech */}
            <button
              type="button"
              onClick={() => openModule("/text-to-speech")}
              className="group relative overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-[#0d1e24] to-[#0b1322] p-5 md:p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/70 hover:shadow-xl hover:shadow-emerald-500/15"
            >
              <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-400/5 blur-2xl transition-all duration-300 group-hover:bg-emerald-400/15" />

              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 rounded-xl border border-emerald-400/30 bg-emerald-400/10 flex items-center justify-center text-emerald-400 transition-all duration-300 group-hover:scale-110 group-hover:bg-emerald-400/20">
                    <Volume2 size={27} />
                  </div>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-bold text-emerald-300">
                    TTS MODULE
                  </span>
                </div>

                <h3 className="mt-4 text-xl md:text-3xl font-black transition-colors duration-300 group-hover:text-emerald-300">
                  Text to Speech
                </h3>

                <p className="mt-2 max-w-lg text-base md:text-lg leading-relaxed text-slate-300">
                  Enter your text, choose a language and voice,
                  and convert written content into natural-sounding
                  speech audio.
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-2.5 font-bold text-lg text-slate-950 shadow-lg shadow-emerald-950/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-emerald-300">
                  Open Text to Speech
                  <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>
            </button>

          </div>
        </section>

        {/* Supported Languages */}
        <section className="shrink-0 relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#101f35] px-3 py-2 md:px-4 md:py-2.5">

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-400/15 flex items-center justify-center text-cyan-300">
                  <Globe2 size={18} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">
                    Supported Languages
                  </h2>
                  <p className="text-lg text-slate-300">
                    Choose your preferred language
                  </p>
                </div>
              </div>

              <Languages size={19} className="text-cyan-300" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {languages.map((language) => (
                <button
                  key={language.code}
                  type="button"
                  onClick={() => setSelectedLang(language.name)}
                  aria-pressed={selectedLang === language.name}
                  className={`rounded-lg border px-2 py-1.5 text-center transition-all duration-300 hover:-translate-y-0.5 ${
                    selectedLang === language.name
                      ? "border-cyan-300 bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-300/50 shadow-lg shadow-cyan-400/10"
                      : "border-slate-700 bg-[#0b192b] text-slate-300 hover:border-cyan-400/60 hover:bg-cyan-400/5"
                  }`}
                >
                  <span className="block text-lg">
                    {language.flag}
                  </span>

                  <span className="block text-base font-extrabold">
                    {language.name}
                  </span>

                  <span className="block text-lg font-semibold text-slate-400 mt-0.5">
                    {language.code}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-2.5 text-base md:text-lg font-black tracking-tight text-cyan-200">
              Selected language:{" "}
              <span className="text-cyan-300 underline decoration-cyan-400 decoration-2 underline-offset-4">
                {selectedLang}
              </span>
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;