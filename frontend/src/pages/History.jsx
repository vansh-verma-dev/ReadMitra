import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  FaFileAlt,
  FaTrash,
  FaEye,
  FaPlus,
  FaSearch,
  FaSpinner,
  FaVolumeUp,
  FaStop,
  FaCopy,
  FaRedo,
} from "react-icons/fa";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:9000"
).replace(/\/+$/, "");

const API = `${API_URL}/api`;

const LANGS = [
  { code: "en", label: "English", voice: "en-IN", name: "English" },
  { code: "hi", label: "हिन्दी", voice: "hi-IN", name: "Hindi" },
];

const authHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const getErrorMessage = (err) => {
  if (!err.response) {
    return "Cannot reach the server. Please check your connection and try again.";
  }
  if (err.response.status === 401) {
    return "Your session has expired. Please login again.";
  }
  if (err.response.status === 404) {
    return "Not found. It may have been deleted already.";
  }
  return (
    err.response.data?.message ||
    err.response.data?.error ||
    "Something went wrong. Please try again."
  );
};

// Which language is this text written in?
const getSourceCode = (language, text) => {
  if (language === "eng") return "en";
  if (language === "hin") return "hi";
  const devanagari = (text.match(/[ऀ-ॿ]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return devanagari > latin ? "hi" : "en";
};

const langLabel = (language) =>
  ({ eng: "English", hin: "Hindi" })[language] ||
  (language ? String(language) : "Auto");

const langBadge = (language) =>
  ({
    eng: "bg-sky-50 text-sky-700",
    hin: "bg-orange-50 text-orange-700",
  })[language] || "bg-slate-100 text-slate-600";

const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

/* ---------------- View window ---------------- */

const ViewModal = ({ item, onClose }) => {
  const speechId = useRef(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [texts, setTexts] = useState({}); // { en: "...", hi: "..." }
  const [sourceCode, setSourceCode] = useState(null);
  const [view, setView] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load the full text of this scan
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { data } = await axios.get(`${API}/history/${item._id}`, {
          headers: authHeaders(),
        });
        if (cancelled) return;

        const text = data.history?.extractedText || "";
        if (!text) {
          setError("This scan has no text.");
          return;
        }

        const code = getSourceCode(data.history.language, text);
        setTexts({ [code]: text });
        setSourceCode(code);
        setView(code);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
      window.speechSynthesis?.cancel();
    };
  }, [item._id]);

  
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stopSpeaking = () => {
    speechId.current += 1;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const chooseLanguage = async (code) => {
    if (translating || !sourceCode || code === view) return;

    stopSpeaking();
    setError("");
    const previous = view;
    setView(code);

    if (!texts[code]) {
      setTranslating(true);
      try {
        const { data } = await axios.post(
          `${API}/documents/translate`,
          { text: texts[sourceCode], from: sourceCode, to: code },
          { headers: authHeaders(), timeout: 120000 }
        );
        if (!data?.translatedText) throw new Error("EMPTY");
        setTexts((prev) => ({ ...prev, [code]: data.translatedText }));
      } catch (err) {
        setError(
          err.message === "EMPTY"
            ? "Translation came back empty. Please try again."
            : getErrorMessage(err)
        );
        setView(previous);
      } finally {
        setTranslating(false);
      }
    }
  };

  const speak = () => {
    const synth = window.speechSynthesis;
    const text = texts[view];
    const langInfo = LANGS.find((l) => l.code === view);

    if (!synth || !text || !langInfo) {
      setError("Audio reading is not supported on this device.");
      return;
    }

    const voices = synth.getVoices();
    const prefix = langInfo.voice.slice(0, 2).toLowerCase();
    if (
      voices.length &&
      !voices.some((v) => v.lang.toLowerCase().startsWith(prefix))
    ) {
      setError(
        `No ${langInfo.name} voice found on this device. Install one in your device's text-to-speech settings.`
      );
      return;
    }

    setError("");
    synth.cancel();
    speechId.current += 1;
    const currentId = speechId.current;

    const chunks = (text.match(/[^.!?।\n]+[.!?।]?/g) || [text])
      .map((c) => c.trim())
      .filter(Boolean);

    let completed = 0;
    chunks.forEach((chunk) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = langInfo.voice;
      utterance.rate = 0.95;
      utterance.onend = () => {
        if (speechId.current !== currentId) return;
        completed += 1;
        if (completed === chunks.length) setSpeaking(false);
      };
      utterance.onerror = () => {
        if (speechId.current === currentId) setSpeaking(false);
      };
      synth.speak(utterance);
    });
    setSpeaking(true);
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(texts[view] || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy. Please select the text and copy it.");
    }
  };

  const currentText = texts[view] || "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-slate-900">
              {item.document || "Untitled document"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatDate(item.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
              <FaSpinner className="animate-spin" /> Loading your document...
            </div>
          ) : (
            <>
              {error && (
                <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {sourceCode && (
                <>
                  <div className="flex gap-2">
                    {LANGS.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => chooseLanguage(l.code)}
                        disabled={translating}
                        className={`rounded-full border px-5 py-2 text-sm font-medium transition disabled:opacity-60 ${
                          view === l.code
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-200 text-slate-600 hover:border-teal-400"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 min-h-40 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-800">
                    {translating ? (
                      <span className="flex items-center gap-2 text-slate-500">
                        <FaSpinner className="animate-spin" /> Getting your
                        text...
                      </span>
                    ) : (
                      currentText
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={speaking ? stopSpeaking : speak}
                      disabled={translating || !currentText}
                      className={`flex items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        speaking
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-teal-600 hover:bg-teal-700"
                      }`}
                    >
                      {speaking ? (
                        <>
                          <FaStop /> Stop
                        </>
                      ) : (
                        <>
                          <FaVolumeUp /> Listen
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={copyText}
                      disabled={translating || !currentText}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FaCopy /> {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>

                  <p className="mt-3 text-center text-xs text-slate-400">
                    Translation is only for understanding. For medical or legal
                    documents, please confirm with a professional.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- History page ---------------- */

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [viewItem, setViewItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get(`${API}/history`, {
        headers: authHeaders(),
      });
      setHistory(data.history || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const askDelete = (item) => {
    setDeleteError("");
    setDeleteItem(item);
  };

  const confirmDelete = async () => {
    if (!deleteItem || deleting) return;
    setDeleting(true);
    setDeleteError("");

    try {
      await axios.delete(`${API}/history/${deleteItem._id}`, {
        headers: authHeaders(),
      });
      setHistory((prev) => prev.filter((h) => h._id !== deleteItem._id));
      setDeleteItem(null);
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const query = search.trim().toLowerCase();
  const visible = history.filter((h) =>
    (h.document || "").toLowerCase().includes(query)
  );

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Scan history
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading..."
                : history.length === 0
                ? "Your scanned documents will appear here."
                : `${history.length} saved ${
                    history.length === 1 ? "document" : "documents"
                  }`}
            </p>
          </div>

          <Link
            to="/scan"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <FaPlus className="text-xs" /> New scan
          </Link>
        </div>

      
        {history.length > 5 && (
          <div className="relative mt-5">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by document name"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500"
            />
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="mt-6 space-y-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadHistory}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
            >
              <FaRedo className="text-xs" /> Try again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && history.length === 0 && (
          <div className="mt-6 flex flex-col items-center rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-slate-200">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-400">
              <FaFileAlt />
            </span>
            <h2 className="mt-4 font-semibold text-slate-800">No scans yet</h2>
            <p className="mt-1 text-sm text-slate-500">
              Scan your first document and it will be saved here.
            </p>
            <Link
              to="/scan"
              className="mt-5 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Scan a document
            </Link>
          </div>
        )}

        {/* List */}
        {!loading && !error && history.length > 0 && (
          <div className="mt-6 space-y-3">
            {visible.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                No document matches "{search}".
              </p>
            )}

            {visible.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:ring-teal-300 sm:flex-row sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => setViewItem(item)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <FaFileAlt />
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-slate-900">
                      {item.document || "Untitled document"}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${langBadge(
                          item.language
                        )}`}
                      >
                        {langLabel(item.language)}
                      </span>
                    </span>
                  </span>
                </button>

                <div className="flex gap-2 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewItem(item)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-teal-400 hover:text-teal-700 sm:flex-none"
                  >
                    <FaEye /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => askDelete(item)}
                    aria-label={`Delete ${item.document || "document"}`}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                  >
                    <FaTrash /> <span className="sm:hidden">Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View window */}
      {viewItem && (
        <ViewModal item={viewItem} onClose={() => setViewItem(null)} />
      )}

      {/* Delete confirmation */}
      {deleteItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !deleting && setDeleteItem(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <FaTrash />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              Delete this scan?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              "{deleteItem.document || "Untitled document"}" will be removed
              permanently. This cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {deleteError}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? <FaSpinner className="animate-spin" /> : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default HistoryPage;