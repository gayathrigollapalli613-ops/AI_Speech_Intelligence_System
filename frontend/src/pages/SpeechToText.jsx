
import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Mic,
  UploadCloud,
  Languages,
  FileAudio,
  ArrowRight,
  Sparkles,
  FileText,
} from "lucide-react";

import api from "../api/axios";

function SpeechToText() {
  const location = useLocation();

  const languageMap = {
    English: "en",
    Telugu: "te",
    Hindi: "hi",
    Tamil: "ta",
    Kannada: "kn",
  };

  const selectedDashboardLanguage = location.state?.selectedLanguage;
  const initialLanguage = languageMap[selectedDashboardLanguage] || "te";

  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState(initialLanguage);
  const [audioLanguage, setAudioLanguage] = useState("auto");
  const [transcription, setTranscription] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (selectedFile) => {
    setFile(selectedFile);
    setTranscription("");
    setTranslatedText("");
    setSourceLanguage("");
    setError("");
  };

  const handleTranscribe = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setTranscription("");
    setTranslatedText("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("language", audioLanguage);

      const response = await api.post("/api/speech/transcribe", formData);

      setTranscription(response.data.transcription);
      setSourceLanguage(response.data.detected_language);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : typeof detail === "string"
            ? detail
            : "Audio transcription failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!transcription || !sourceLanguage) return;

    setTranslating(true);
    setError("");
    setTranslatedText("");

    try {
      const response = await api.post("/api/speech/translate", {
        text: transcription,
        source_language: sourceLanguage,
        target_language: language,
      });

      setTranslatedText(response.data.translated_text);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(typeof detail === "string" ? detail : "Translation failed.");
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="w-full max-w-full min-w-0 px-6 md:px-8 pt-6 pb-6 text-white">
      <div className="w-full flex flex-col gap-7">

        {/* Page Heading */}
        <section className="flex flex-col gap-3">
          <p className="text-sm md:text-base font-extrabold uppercase tracking-wider text-cyan-400">
            AI Speech Processing
          </p>

          <h1 className="text-3xl md:text-[42px] font-black tracking-tight leading-tight text-white">
            Speech to Text
          </h1>

          <p className="text-lg md:text-xl text-slate-200 font-medium leading-8 max-w-5xl">
            Upload your audio, generate transcription and translate it into your
            preferred language.
          </p>
        </section>

        {/* Main Upload Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 w-full min-w-0 items-stretch">

          {/* Upload Card */}
          <section className="lg:col-span-7 min-w-0 rounded-2xl border border-slate-700/80 bg-[#0b1322] p-7 md:p-8 shadow-lg shadow-black/25 flex flex-col gap-6">

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
                <UploadCloud size={26} />
              </div>

              <div className="min-w-0 flex flex-col gap-2">
                <h2 className="text-xl md:text-[26px] font-extrabold tracking-tight text-white">
                  Upload Audio
                </h2>

                <p className="text-lg md:text-xl text-slate-300 font-medium">
                  Select an audio file to get started
                </p>
              </div>
            </div>

            <label
              htmlFor="audio-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const droppedFile = e.dataTransfer.files?.[0] || null;
                if (droppedFile) handleFileChange(droppedFile);
              }}
              className={`flex-1 min-h-[270px] rounded-2xl border-2 border-dashed px-6 py-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-5 ${
                isDragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-slate-700/90 bg-[#080f1c] hover:border-cyan-400/60 hover:bg-[#0d172a]"
              }`}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
                <UploadCloud size={30} />
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="text-lg md:text-[22px] font-bold text-white">
                  Drag &amp; drop your audio file
                </h3>

                <p className="text-lg md:text-xl text-slate-200 font-medium">
                  or{" "}
                  <span className="text-cyan-400 font-bold underline underline-offset-4">
                    Browse files
                  </span>
                </p>
              </div>

              <span className="text-sm md:text-base text-slate-300 font-medium">
                Supported formats: MP3, WAV, M4A, AAC
              </span>

              <input
                id="audio-upload"
                type="file"
                accept=".wav,.mp3,.m4a,.aac"
                className="hidden"
                onChange={(e) => {
                  handleFileChange(e.target.files?.[0] || null);
                  e.target.value = "";
                }}
              />
            </label>

            {file && (
              <div className="flex items-center gap-4 p-5 rounded-xl bg-cyan-500/10 border border-cyan-500/25">
                <FileAudio className="text-cyan-400 shrink-0" size={28} />

                <div className="min-w-0 flex flex-col gap-2">
                  <p className="text-lg md:text-xl font-extrabold text-white">
                    Selected Audio
                  </p>

                  <p className="text-sm md:text-base text-slate-200 truncate">
                    {file.name}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Language Settings Card */}
          <section className="lg:col-span-5 min-w-0 rounded-2xl border border-slate-700/80 bg-[#0b1322] p-7 md:p-8 shadow-lg shadow-black/25 flex flex-col justify-between gap-6">

            <div className="flex flex-col gap-6">

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/15 text-purple-400">
                  <Languages size={26} />
                </div>

                <div className="min-w-0 flex flex-col gap-2">
                  <h2 className="text-xl md:text-[26px] font-extrabold tracking-tight text-white">
                    Language Settings
                  </h2>

                  <p className="text-lg md:text-xl text-slate-300 font-medium">
                    Select your audio and translation languages
                  </p>
                </div>
              </div>

              {/* Audio Language Dropdown */}
              <div className="flex flex-col gap-3">
                <label
                  htmlFor="audio-language"
                  className="text-lg md:text-xl font-extrabold text-white"
                >
                  Audio Language
                </label>

                <p className="text-lg text-slate-300">
                  Select the language spoken in your uploaded audio.
                </p>

                <select
                  id="audio-language"
                  value={audioLanguage}
                  onChange={(e) => {
                    setAudioLanguage(e.target.value);
                    setTranscription("");
                    setTranslatedText("");
                    setSourceLanguage("");
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-[#121d31] px-4 py-4 text-lg md:text-xl font-bold text-white outline-none focus:border-cyan-400 transition"
                >
                  <option value="auto" className="bg-[#0b1322] text-white">
                    Auto Detect
                  </option>
                  <option value="en" className="bg-[#0b1322] text-white">
                    English
                  </option>
                  <option value="te" className="bg-[#0b1322] text-white">
                    Telugu
                  </option>
                  <option value="hi" className="bg-[#0b1322] text-white">
                    Hindi
                  </option>
                  <option value="ta" className="bg-[#0b1322] text-white">
                    Tamil
                  </option>
                  <option value="kn" className="bg-[#0b1322] text-white">
                    Kannada
                  </option>
                </select>
              </div>

              {/* Translation Language Dropdown */}
              <div className="flex flex-col gap-3">
                <label
                  htmlFor="translate-output-to"
                  className="text-lg md:text-xl font-extrabold text-white"
                >
                  Translate Output To
                </label>

                <p className="text-lg text-slate-300">
                  Select the language you want the transcription translated into.
                </p>

                <select
                  id="translate-output-to"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setTranslatedText("");
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-[#121d31] px-4 py-4 text-lg md:text-xl font-bold text-white outline-none focus:border-cyan-400 transition"
                >
                  <option value="te" className="bg-[#0b1322] text-white">
                    Telugu
                  </option>
                  <option value="hi" className="bg-[#0b1322] text-white">
                    Hindi
                  </option>
                  <option value="ta" className="bg-[#0b1322] text-white">
                    Tamil
                  </option>
                  <option value="kn" className="bg-[#0b1322] text-white">
                    Kannada
                  </option>
                  <option value="en" className="bg-[#0b1322] text-white">
                    English
                  </option>
                </select>
              </div>

              <div className="rounded-2xl border border-slate-700/70 bg-[#0e182b] p-6 flex flex-col gap-5">

                <div className="flex items-center gap-3 text-lg md:text-xl font-extrabold text-white">
                  <Sparkles size={22} className="text-cyan-400 shrink-0" />
                  <h3>How it works</h3>
                </div>

                <div className="flex flex-col gap-5">

                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-sm font-extrabold">
                      1
                    </span>

                    <p className="text-base md:text-lg text-slate-100 font-medium">
                      Upload your audio file.
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-sm font-extrabold">
                      2
                    </span>

                    <p className="text-base md:text-lg text-slate-100 font-medium">
                      Convert speech into text using the selected audio language.
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-sm font-extrabold">
                      3
                    </span>

                    <p className="text-base md:text-lg text-slate-100 font-medium">
                      Translate into your selected output language.
                    </p>
                  </div>

                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTranscribe}
              disabled={!file || loading}
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#0e7c8b] via-[#1c59ab] to-[#322ba1] hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-white px-6 py-4 rounded-xl text-lg md:text-xl font-extrabold transition shadow-lg shadow-black/25"
            >
              <Mic size={22} />
              <span>{loading ? "Transcribing Audio..." : "Transcribe Audio"}</span>
              {!loading && <ArrowRight size={21} />}
            </button>

          </section>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/35 text-red-300 rounded-xl p-5 text-base md:text-lg font-semibold">
            {error}
          </div>
        )}

        {/* Transcription Output */}
        {transcription && (
          <section className="bg-[#0b1322] border border-slate-700/80 rounded-2xl p-7 md:p-8 shadow-lg shadow-black/25">

            <div className="flex flex-wrap items-center justify-between gap-5 mb-7">

              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
                  <FileText size={26} />
                </div>

                <div className="flex flex-col gap-2">
                  <h2 className="text-xl md:text-[26px] font-extrabold text-white">
                    Transcription Output
                  </h2>

                  <p className="text-base md:text-lg text-slate-300 font-medium">
                    Your original converted text
                  </p>
                </div>
              </div>

              <span className="text-sm md:text-base font-bold text-cyan-300 bg-cyan-500/15 border border-cyan-500/25 px-4 py-2 rounded-full">
                Detected: {sourceLanguage}
              </span>

            </div>

            <div className="bg-[#080f1c] border border-slate-700/80 rounded-2xl p-6 md:p-7">
              <p className="text-lg md:text-xl text-white font-medium leading-10 whitespace-pre-wrap">
                {transcription}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-5 mt-7">

              <div className="flex flex-col gap-2">
                <h3 className="text-lg md:text-xl font-extrabold text-white">
                  Translate Transcription
                </h3>

                <p className="text-base md:text-lg text-slate-300 font-medium">
                  Selected language: {language.toUpperCase()}
                </p>
              </div>

              <button
                type="button"
                onClick={handleTranslate}
                disabled={translating}
                className="flex items-center justify-center gap-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-7 py-4 rounded-xl text-base md:text-lg font-bold transition"
              >
                <Languages size={21} />
                <span>{translating ? "Translating..." : "Translate"}</span>
              </button>

            </div>
          </section>
        )}

        {/* Translation Output */}
        {translatedText && (
          <section className="bg-[#0b1322] border border-emerald-500/30 rounded-2xl p-7 md:p-8 shadow-lg shadow-black/25">

            <div className="flex items-center gap-4 mb-7">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                <Languages size={26} />
              </div>

              <div className="flex flex-col gap-2">
                <h2 className="text-xl md:text-[26px] font-extrabold text-white">
                  Translated Output
                </h2>

                <p className="text-base md:text-lg text-slate-300 font-medium">
                  Your translated text
                </p>
              </div>

            </div>

            <div className="bg-[#080f1c] border border-slate-700/80 rounded-2xl p-6 md:p-7">
              <p className="text-lg md:text-xl text-white font-medium leading-10 whitespace-pre-wrap">
                {translatedText}
              </p>
            </div>

          </section>
        )}

      </div>
    </div>
  );
}

export default SpeechToText;
