
import { useState, useEffect, useRef } from "react";
import {
  History,
  Search,
  FileText,
  Trash2,
  Eye,
  Play,
  Download,
  X,
  AudioLines,
} from "lucide-react";
import api from "../api/axios";

function HistoryPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioLoading, setAudioLoading] = useState(false);

  const audioRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError("");

      try {
        const params = {};

        if (filter !== "All") {
          params.module_type = filter;
        }

        if (search.trim()) {
          params.search = search.trim();
        }

        const response = await api.get("/api/history/", { params });
        setRecords(response.data);
      } catch (err) {
        const detail = err.response?.data?.detail;
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to load history records."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [search, filter]);

  // Clean up audio when URL changes or component unmounts
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const clearAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
    }

    setAudioUrl("");
  };

  const closeDetails = () => {
    clearAudio();
    setSelectedRecord(null);
    setAudioLoading(false);
  };

  const handleView = (record) => {
    clearAudio();
    setSelectedRecord(record);
  };

  const handlePlay = async (record) => {
    try {
      setError("");
      setAudioLoading(true);
      setSelectedRecord(record);
      clearAudio();

      const response = await api.get(
        `/api/tts/play/${encodeURIComponent(record.output_text)}`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      setAudioUrl(url);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to play this audio file."
      );
    } finally {
      setAudioLoading(false);
    }
  };

  const handleDownload = async (record) => {
    try {
      setError("");

      const response = await api.get(
        `/api/tts/download/${encodeURIComponent(record.output_text)}`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = record.output_text;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to download this audio file."
      );
    }
  };

  const handleDelete = async (historyId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this history record?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/api/history/${historyId}`);

      setRecords((previousRecords) =>
        previousRecords.filter(
          (record) => record.history_id !== historyId
        )
      );

      if (selectedRecord?.history_id === historyId) {
        closeDetails();
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to delete history record."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  const getModuleColor = (module) => {
    if (module === "TTS") {
      return "bg-emerald-500/15 border-emerald-500/30 text-emerald-300";
    }

    if (module === "STT") {
      return "bg-cyan-500/15 border-cyan-500/30 text-cyan-300";
    }

    return "bg-purple-500/15 border-purple-500/30 text-purple-300";
  };

  return (
    <div className="w-full max-w-full min-w-0 px-6 md:px-8 pt-5 pb-4 text-white">
      <div className="w-full flex flex-col gap-5">

        <section>
          <h1 className="text-3xl md:text-[42px] font-black tracking-tight leading-tight text-white">
            My History
          </h1>

          <p className="text-base md:text-xl text-slate-200 font-medium mt-1">
            View your previous speech conversions and translations.
          </p>
        </section>

        <section className="w-full min-w-0 rounded-2xl border border-slate-700/80 bg-[#0b1322] p-6 md:p-7 shadow-lg shadow-black/25 flex flex-col gap-5">

          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
              <History size={24} />
            </div>

            <div>
              <h2 className="text-xl md:text-[26px] font-extrabold tracking-tight text-white">
                Conversion History
              </h2>

              <p className="text-sm md:text-base text-slate-300 mt-1">
                Your previous activities are saved here.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full min-w-0">

            <div className="lg:col-span-9 flex items-center gap-3 bg-[#080f1c] border border-slate-700/90 rounded-xl px-4 py-3 focus-within:border-cyan-400 transition">
              <Search className="text-slate-300 shrink-0" size={21} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search history..."
                className="w-full bg-transparent outline-none text-lg md:text-xl font-medium text-white placeholder:text-slate-400"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full bg-[#121d31] border border-slate-700 rounded-xl px-4 py-3 text-lg md:text-xl font-bold text-white outline-none focus:border-cyan-400 transition"
              >
                <option value="All">All Activities</option>
                <option value="STT">Speech to Text</option>
                <option value="TTS">Text to Speech</option>
                <option value="TRANSLATION">Translation</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="text-red-300 text-base md:text-lg font-bold">
              {error}
            </p>
          )}

          <div className="w-full overflow-x-auto rounded-2xl border border-slate-700/70 bg-[#080f1c]">

            <table className="w-full text-left border-collapse">
              <thead className="border-b border-slate-700/80 bg-[#0e182b] text-slate-200 text-base md:text-lg font-extrabold">
                <tr>
                  <th className="py-4 px-5">ID</th>
                  <th className="py-4 px-5">Module</th>
                  <th className="py-4 px-5">Input</th>
                  <th className="py-4 px-5">Output</th>
                  <th className="py-4 px-5">Date</th>
                  <th className="py-4 px-5 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800 text-base md:text-lg font-medium text-white">

                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-lg font-bold text-slate-200">
                      Loading history...
                    </td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-lg font-bold text-slate-300">
                      <FileText className="mx-auto mb-2" size={32} />
                      No history records found.
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr
                      key={record.history_id}
                      className="hover:bg-[#0f192c] transition"
                    >
                      <td className="py-4 px-5 font-bold whitespace-nowrap">
                        {record.history_id}
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className={`inline-block border px-3.5 py-1 rounded-lg text-sm md:text-base font-extrabold tracking-wide ${getModuleColor(record.module_type)}`}>
                          {record.module_type}
                        </span>
                      </td>

                      <td className="py-4 px-5 max-w-xs">
                        <div className="truncate" title={record.input_text || ""}>
                          {record.input_text || "N/A"}
                        </div>
                      </td>

                      <td className="py-4 px-5 max-w-xs">
                        <div
                          className="truncate"
                          title={record.translation_text || record.output_text || ""}
                        >
                          {record.module_type === "TTS"
                            ? "Generated Audio"
                            : record.translation_text || record.output_text || "N/A"}
                        </div>
                      </td>

                      <td className="py-4 px-5 text-slate-200 whitespace-nowrap">
                        {formatDate(record.created_at)}
                      </td>

                      <td className="py-4 px-5">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            type="button"
                            onClick={() => handleView(record)}
                            title="View details"
                            className="rounded-lg p-2 text-cyan-400 hover:bg-cyan-500/15 transition"
                          >
                            <Eye size={20} />
                          </button>

                          {record.module_type === "TTS" && (
                            <>
                              <button
                                type="button"
                                onClick={() => handlePlay(record)}
                                title="Play audio"
                                className="rounded-lg p-2 text-emerald-400 hover:bg-emerald-500/15 transition"
                              >
                                <Play size={20} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDownload(record)}
                                title="Download audio"
                                className="rounded-lg p-2 text-blue-400 hover:bg-blue-500/15 transition"
                              >
                                <Download size={20} />
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(record.history_id)}
                            title="Delete history"
                            className="rounded-lg p-2 text-rose-400 hover:bg-rose-500/15 hover:text-rose-300 transition"
                          >
                            <Trash2 size={20} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))
                )}

              </tbody>
            </table>
          </div>

          <p className="text-sm md:text-base text-slate-400 font-medium">
            Total records: {records.length}
          </p>
        </section>
      </div>

      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">

          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0b1322] p-6 md:p-8 shadow-2xl">

            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                  <FileText size={23} />
                </div>

                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold">
                    History Details
                  </h2>
                  <p className="text-sm text-slate-400">
                    Record #{selectedRecord.history_id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 transition"
                title="Close"
              >
                <X size={23} />
              </button>
            </div>

            <div className="flex flex-col gap-5">

              <div>
                <p className="text-sm font-bold text-cyan-300 mb-2">MODULE</p>
                <span className={`inline-block border px-4 py-2 rounded-lg font-bold ${getModuleColor(selectedRecord.module_type)}`}>
                  {selectedRecord.module_type}
                </span>
              </div>

              <div>
                <p className="text-sm font-bold text-cyan-300 mb-2">INPUT</p>
                <div className="bg-[#080f1c] border border-slate-700 rounded-xl p-4 text-base leading-8 whitespace-pre-wrap break-words">
                  {selectedRecord.input_text || "N/A"}
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-cyan-300 mb-2">OUTPUT</p>
                <div className="bg-[#080f1c] border border-slate-700 rounded-xl p-4 text-base leading-8 whitespace-pre-wrap break-words">
                  {selectedRecord.module_type === "TTS"
                    ? "Generated Audio"
                    : selectedRecord.translation_text || selectedRecord.output_text || "N/A"}
                </div>
              </div>

              {selectedRecord.source_language && (
                <div>
                  <p className="text-sm font-bold text-cyan-300 mb-2">SOURCE LANGUAGE</p>
                  <p className="text-base text-slate-200">
                    {selectedRecord.source_language}
                  </p>
                </div>
              )}

              {selectedRecord.target_language && (
                <div>
                  <p className="text-sm font-bold text-cyan-300 mb-2">TARGET LANGUAGE</p>
                  <p className="text-base text-slate-200">
                    {selectedRecord.target_language}
                  </p>
                </div>
              )}

              <div>
                <p className="text-sm font-bold text-cyan-300 mb-2">DATE</p>
                <p className="text-base text-slate-200">
                  {formatDate(selectedRecord.created_at)}
                </p>
              </div>

              {selectedRecord.module_type === "TTS" && (
                <div className="rounded-xl border border-slate-700 bg-[#080f1c] p-4 flex flex-col gap-4">

                  <div className="flex items-center gap-2 text-cyan-300 font-bold">
                    <AudioLines size={21} />
                    Generated Audio
                  </div>

                  <p className="text-sm text-slate-400 break-all">
                    {selectedRecord.output_text}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handlePlay(selectedRecord)}
                      disabled={audioLoading}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-bold transition"
                    >
                      <Play size={18} />
                      {audioLoading ? "Loading..." : "Play Audio"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownload(selectedRecord)}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold transition"
                    >
                      <Download size={18} />
                      Download
                    </button>
                  </div>

                  {audioUrl && (
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      controls
                      autoPlay
                      className="w-full"
                    />
                  )}
                </div>
              )}

            </div>

            <button
              type="button"
              onClick={closeDetails}
              className="w-full mt-7 rounded-xl bg-slate-700 hover:bg-slate-600 py-3 font-bold text-white transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
