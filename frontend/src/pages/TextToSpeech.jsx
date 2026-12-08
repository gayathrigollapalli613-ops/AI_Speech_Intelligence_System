
import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  Volume2,
  Languages,
  Play,
  Download,
  Sparkles,
  AudioLines,
} from "lucide-react";
import api from "../api/axios";

function TextToSpeech() {
  const location = useLocation();

  const languageMap = {
    English: "English",
    Telugu: "Telugu",
    Hindi: "Hindi",
    Tamil: "Tamil",
    Kannada: "Kannada",
  };

  const selectedDashboardLanguage = location.state?.selectedLanguage;
  const initialLanguage =
    languageMap[selectedDashboardLanguage] || "English";

  const [text, setText] = useState("");
  const [language, setLanguage] = useState(initialLanguage);
  const [voice, setVoice] = useState("en-US-AriaNeural");
  const [filename, setFilename] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const audioRef = useRef(null);

  const voices = {
    English: [
      { value: "en-US-AriaNeural", label: "Aria (English)" },
      { value: "en-US-GuyNeural", label: "Guy (English)" },
    ],
    Telugu: [
      { value: "te-IN-ShrutiNeural", label: "Shruti (Telugu)" },
    ],
    Hindi: [
      { value: "hi-IN-SwaraNeural", label: "Swara (Hindi)" },
    ],
    Tamil: [
      { value: "ta-IN-PallaviNeural", label: "Pallavi (Tamil)" },
    ],
    Kannada: [
      { value: "kn-IN-SapnaNeural", label: "Sapna (Kannada)" },
    ]
  };

  useEffect(() => {
    const availableVoices = voices[language];

    if (availableVoices) {
      setVoice(availableVoices[0].value);
    }
  }, [language]);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleGenerate = async () => {
    if (!text.trim()) {
      setError("Please enter some text first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setFilename("");
    setPlaying(false);
    setAudioUrl("");

    try {
      const response = await api.post("/api/tts/generate", {
        text: text,
        language: language,
        voice: voice,
      });

      setFilename(response.data.filename);
      setMessage("Speech generated successfully!");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : typeof detail === "string"
            ? detail
            : "Speech generation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = async () => {
    try {
      setError("");

      if (!audioUrl) {
        const response = await api.get(`/api/tts/play/${filename}`, {
          responseType: "blob",
        });

        const url = URL.createObjectURL(response.data);
        setAudioUrl(url);

        setTimeout(() => {
          if (audioRef.current) {
            audioRef.current.play().catch(() => {
              setError("Unable to start audio playback.");
            });
          }
        }, 150);
      } else if (audioRef.current) {
        await audioRef.current.play();
      }
    } catch {
      setError("Unable to play the generated audio.");
    }
  };

  const handleDownload = async () => {
    try {
      setError("");

      const response = await api.get(`/api/tts/download/${filename}`, {
        responseType: "blob",
      });

      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Unable to download the audio file.");
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 px-6 md:px-8 pt-5 pb-4 text-white">
      <div className="w-full flex flex-col gap-5">

        {/* Page Heading */}
        <section>
          <p className="text-sm md:text-base font-extrabold uppercase tracking-wider text-emerald-400">
            AI Speech Synthesis
          </p>

          <h1 className="text-3xl md:text-[42px] font-black tracking-tight leading-tight text-white mt-0.5">
            Text to Speech
          </h1>

          <p className="text-base md:text-xl text-slate-200 font-medium mt-1">
            Convert your written text into natural speech.
          </p>
        </section>

        {/* Main Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full min-w-0 items-stretch">

          {/* Left Card */}
          <section className="lg:col-span-7 min-w-0 rounded-2xl border border-slate-700/80 bg-[#0b1322] p-6 md:p-7 shadow-lg shadow-black/25 flex flex-col justify-between gap-5">

            <div className="flex flex-col gap-5">

              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                  <Volume2 size={24} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-xl md:text-[26px] font-extrabold tracking-tight text-white">
                    Speech Generation
                  </h2>
                  <p className="text-lg md:text-xl text-slate-300 font-medium">
                    Enter text, pick language and voice to synthesize audio
                  </p>
                </div>
              </div>

              {/* Text Input */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="tts-text"
                  className="text-lg md:text-xl font-extrabold text-white"
                >
                  Enter Your Text
                </label>

                <textarea
                  id="tts-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type something you want to convert into speech..."
                  rows={5}
                  className="w-full min-h-[165px] bg-[#080f1c] border border-slate-700/90 rounded-2xl p-4 text-lg md:text-xl font-medium text-white placeholder:text-slate-400 outline-none focus:border-emerald-400 transition resize-none leading-relaxed"
                />
              </div>

              {/* Language and Voice */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="tts-language"
                    className="text-base md:text-lg font-bold text-white"
                  >
                    Language
                  </label>

                  <div className="flex items-center gap-3 bg-[#121d31] border border-slate-700 rounded-xl px-4 py-3 focus-within:border-emerald-400 transition">
                    <Languages className="text-emerald-400 shrink-0" size={21} />

                    <select
                      id="tts-language"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-transparent flex-1 outline-none text-lg md:text-xl font-bold text-white"
                    >
                      {Object.keys(voices).map((lang) => (
                        <option
                          key={lang}
                          value={lang}
                          className="bg-[#0b1322] text-white"
                        >
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="tts-voice"
                    className="text-base md:text-lg font-bold text-white"
                  >
                    Voice
                  </label>

                  <select
                    id="tts-voice"
                    value={voice}
                    onChange={(e) => setVoice(e.target.value)}
                    className="w-full bg-[#121d31] border border-slate-700 rounded-xl px-4 py-3 text-lg md:text-xl font-bold text-white outline-none focus:border-emerald-400 transition"
                  >
                    {voices[language].map((item) => (
                      <option
                        key={item.value}
                        value={item.value}
                        className="bg-[#0b1322] text-white"
                      >
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Generate Button */}
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!text.trim() || loading}
              className="w-full bg-gradient-to-r from-[#0e7c8b] via-[#1c59ab] to-[#322ba1] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed px-6 py-3.5 rounded-xl text-lg md:text-xl font-extrabold text-white flex items-center justify-center gap-2.5 transition shadow-lg shadow-black/25"
            >
              <Volume2 size={22} />
              <span>{loading ? "Generating..." : "Generate Speech"}</span>
            </button>

            {message && (
              <p className="text-emerald-300 text-base md:text-lg font-bold">
                {message}
              </p>
            )}

            {error && (
              <p className="text-red-300 text-base md:text-lg font-bold">
                {error}
              </p>
            )}

          </section>

          {/* Right Card */}
          <section className="lg:col-span-5 min-w-0 rounded-2xl border border-slate-700/80 bg-[#0b1322] p-6 md:p-7 shadow-lg shadow-black/25 flex flex-col justify-between gap-5">

            <div className="flex flex-col gap-5">

              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
                  <AudioLines size={24} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-xl md:text-[26px] font-extrabold tracking-tight text-white">
                    Generated Audio
                  </h2>
                  <p className="text-lg md:text-xl text-slate-300 font-medium">
                    Listen to or download your speech file
                  </p>
                </div>
              </div>

              {/* Audio Output */}
              <div className="rounded-2xl border border-slate-700/80 bg-[#080f1c] p-5 flex flex-col gap-4">

                <p className="text-lg md:text-xl font-extrabold text-slate-200 break-all">
                  {filename
                    ? `File ready: ${filename}`
                    : "No audio generated yet"}
                </p>

                <div className="flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={handlePlay}
                    disabled={!filename}
                    className="flex-1 min-w-[130px] flex items-center justify-center gap-2 bg-[#172133] hover:bg-[#1f2d45] border border-slate-700 px-5 py-3 rounded-xl text-base md:text-lg font-bold text-white disabled:opacity-45 disabled:cursor-not-allowed transition"
                  >
                    <Play size={19} />
                    <span>Play</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownload}
                    disabled={!filename}
                    className="flex-1 min-w-[130px] flex items-center justify-center gap-2 bg-[#172133] hover:bg-[#1f2d45] border border-slate-700 px-5 py-3 rounded-xl text-base md:text-lg font-bold text-white disabled:opacity-45 disabled:cursor-not-allowed transition"
                  >
                    <Download size={19} />
                    <span>Download</span>
                  </button>

                </div>

                <audio
                  ref={audioRef}
                  src={audioUrl || undefined}
                  controls
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => setPlaying(false)}
                  className="w-full mt-1"
                  hidden={!audioUrl}
                />

                {audioUrl && (
                  <p className="text-sm text-emerald-300 font-semibold">
                    {playing ? "Audio is playing..." : "Audio ready to play"}
                  </p>
                )}

              </div>

              {/* How it Works */}
              <div className="rounded-2xl border border-slate-700/70 bg-[#0e182b] p-5 flex flex-col gap-3.5">

                <div className="flex items-center gap-2 text-lg md:text-xl font-extrabold text-white">
                  <Sparkles size={20} className="text-emerald-400 shrink-0" />
                  <h3>How it works</h3>
                </div>

                <div className="flex flex-col gap-3">

                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-sm font-extrabold">
                      1
                    </span>
                    <p className="text-lg md:text-xl text-slate-100 font-medium">
                      Type or paste your text.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-sm font-extrabold">
                      2
                    </span>
                    <p className="text-lg md:text-xl text-slate-100 font-medium">
                      Select language and voice.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 shrink-0 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-sm font-extrabold">
                      3
                    </span>
                    <p className="text-lg md:text-xl text-slate-100 font-medium">
                      Generate, play, or download audio.
                    </p>
                  </div>

                </div>
              </div>

            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

export default TextToSpeech;
