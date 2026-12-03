import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FaCamera,
  FaVolumeUp,
  FaStop,
  FaSpinner,
  FaRedo,
} from "react-icons/fa";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:9000"
).replace(/\/+$/, "");

const API = `${API_URL}/api`;

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Languages the user can choose to read / listen in
const LANGS = [
  { code: "en", label: "English", voice: "en-IN", name: "English" },
  { code: "hi", label: "हिन्दी", voice: "hi-IN", name: "Hindi" },
];

// Which language is the scanned document written in?
const getSourceCode = (language, text) => {
  if (language === "eng") return "en";
  if (language === "hin") return "hi";
  const devanagari = (text.match(/[ऀ-ॿ]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  return devanagari > latin ? "hi" : "en";
};

const ScanPage = () => {
  const inputRef = useRef(null);
  const speechId = useRef(0);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [texts, setTexts] = useState({}); // { en: "...", hi: "..." }
  const [sourceCode, setSourceCode] = useState(null); // language of the document
  const [view, setView] = useState(null); // language chosen by the user
  const [confidence, setConfidence] = useState(null);

  const [scanning, setScanning] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    return () => window.speechSynthesis?.cancel();
  }, []);

  const getErrorMessage = (err) => {
    if (!err.response) {
      return "Cannot reach the server. Please check your connection and try again.";
    }
    if (err.response.status === 404) {
      return "API not found. Please check the API URL and deployment.";
    }
    if (err.response.status === 401) {
      return "Your session has expired. Please login again.";
    }
    if (err.response.status === 429) {
      return "Too many requests. Please try again in a little while.";
    }
    return (
      err.response.data?.message ||
      err.response.data?.error ||
      "Something went wrong. Please try again."
    );
  };

  const stopSpeaking = () => {
    speechId.current += 1;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  const resetResults = () => {
    setTexts({});
    setSourceCode(null);
    setView(null);
    setConfidence(null);
  };

  const removeFile = () => {
    stopSpeaking();
    setFile(null);
    resetResults();
    setError("");
  };

  // Scan starts automatically as soon as the user picks a photo
  const runScan = async (image) => {
    if (!localStorage.getItem("token")) {
      setError("Please login before scanning a document.");
      return;
    }


    stopSpeaking();
    resetResults();
    setError("");
    setScanning(true);

    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("language", "auto"); // the app detects the document language

      const { data } = await axios.post(`${API}/documents/scan`, formData, {
        headers: authHeaders(),
        timeout: 120000,
      });

      if (!data?.text) {
        throw new Error("EMPTY");
      }

      const code = getSourceCode(data.language, data.text);
      setTexts({ [code]: data.text });
      setSourceCode(code);
      setConfidence(typeof data.confidence === "number" ? data.confidence : null);

      if (data.success) {
        console.log("Scan history saved successfully");
      }
    } catch (err) {
      setError(
        err.message === "EMPTY"
          ? "No readable text found. Please try a clearer, straight photo."
          : getErrorMessage(err)
      );
    } finally {
      setScanning(false);
    }
  };

  const handleFile = (e) => {
    const selected = e.target.files?.[0];
    e.target.value = "";
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setFile(selected);
    runScan(selected);
  };

  // User picks the language they want to read
  const chooseLanguage = async (code) => {
    if (translating || !sourceCode || code === view) return;

    stopSpeaking();
    setError("");
    const previous = view;
    setView(code);

    // Translate only if the document is in the other language
    if (!texts[code]) {
      setTranslating(true);
      try {
        const { data } = await axios.post(
          `${API}/documents/translate`,
          { text: texts[sourceCode], from: sourceCode, to: code },
          { headers: authHeaders(), timeout: 120000 }
        );

        if (!data?.translatedText) {
          throw new Error("EMPTY");
        }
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

  const currentText = texts[view] || "";

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-900">Scan a document</h1>
        <p className="mt-1 text-sm text-slate-500">
          Scan or upload a document, then choose the language you want to read.
        </p>

        {/* Error */}
        {error && (
          <div className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <div className="flex shrink-0 items-center gap-3">
              {file && !scanning && !sourceCode && (
                <button
                  type="button"
                  onClick={() => runScan(file)}
                  className="flex items-center gap-1 font-semibold hover:underline"
                >
                  <FaRedo className="text-xs" /> Retry
                </button>
              )}
              <button type="button" onClick={() => setError("")} aria-label="Close">
                ✕
              </button>
            </div>
          </div>
        )}

        {/* One input: on phones it offers Camera and Gallery */}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          className="hidden"
        />

        {/* Step 1: scan / upload */}
        {!file ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-white px-6 py-14 text-center transition hover:bg-teal-50"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-2xl text-white">
              <FaCamera />
            </span>
            <span className="mt-4 text-lg font-semibold text-slate-800">
              Scan or upload document
            </span>
            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG or WEBP · up to 5 MB
            </span>
          </button>
        ) : (
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
            <img
              src={preview}
              alt="Your document"
              className="h-16 w-16 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">
                {file.name}
              </p>
              <p className="text-xs text-slate-500">
                {scanning
                  ? "Reading your document..."
                  : sourceCode
                    ? "Document is ready"
                    : "Could not read this document"}
              </p>
            </div>
            {scanning ? (
              <FaSpinner className="animate-spin text-xl text-teal-600" />
            ) : (
              <button
                type="button"
                onClick={removeFile}
                className="text-sm font-medium text-teal-700 hover:underline"
              >
                Scan another
              </button>
            )}
          </div>
        )}

        {scanning && (
          <p className="mt-2 text-center text-xs text-slate-500">
            The first scan can take up to 30 seconds.
          </p>
        )}

        {/* Step 2: choose language, then get only that language */}
        {sourceCode && (
          <section className="mt-5 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <p className="text-sm font-semibold text-slate-800">
              Which language do you want?
            </p>

            <div className="mt-3 flex gap-2">
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => chooseLanguage(l.code)}
                  disabled={translating}
                  className={`rounded-full border px-6 py-2 font-medium transition disabled:opacity-60 ${view === l.code
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-teal-400"
                    }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            {view && (
              <>
                {confidence !== null && confidence < 60 && (
                  <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                    Some words may be wrong. A clearer, straight photo will give
                    better results.
                  </p>
                )}

                <div className="mt-4 min-h-40 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-800">
                  {translating ? (
                    <span className="flex items-center gap-2 text-slate-500">
                      <FaSpinner className="animate-spin" /> Getting your text...
                    </span>
                  ) : (
                    currentText
                  )}
                </div>

                <button
                  type="button"
                  onClick={speaking ? stopSpeaking : speak}
                  disabled={translating || !currentText}
                  className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 ${speaking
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

                <p className="mt-3 text-center text-xs text-slate-400">
                  Translation is only for understanding. For medical or legal
                  documents, please confirm with a professional.
                </p>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
};

export default ScanPage;