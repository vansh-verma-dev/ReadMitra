
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FaCamera,
  FaImage,
  FaVolumeUp,
  FaStop,
  FaSpinner,
  FaTrash,
  FaFileAlt,
  FaLanguage,
  FaRedo,
} from "react-icons/fa";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:9000"
).replace(/\/+$/, "");

const API = `${API_URL}/api`;

const MAX_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const DOC_LANGS = [
  { ocr: "eng", code: "en", label: "English" },
  { ocr: "hin", code: "hi", label: "हिन्दी" },
];

const VIEW_LANGS = [
  { code: "en", label: "English", voice: "en-IN" },
  { code: "hi", label: "हिन्दी", voice: "hi-IN" },
];

const ScanPage = () => {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const speechId = useRef(0);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [docLang, setDocLang] = useState(DOC_LANGS[0]);
  const [texts, setTexts] = useState({});
  const [sourceCode, setSourceCode] = useState(null);
  const [view, setView] = useState(null);
  const [confidence, setConfidence] = useState(null);

  const [scanning, setScanning] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const authHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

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
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const getErrorMessage = (err) => {
    if (!err.response) {
      return "Server se connection nahi ho pa raha. Please try again.";
    }

    if (err.response.status === 404) {
      return "API endpoint nahi mila. Render deployment aur API URL check karein.";
    }

    if (err.response.status === 401) {
      return "Session expire ho gaya hai. Please login again.";
    }

    if (err.response.status === 413) {
      return "Image size bahut badi hai. Maximum 5 MB allowed hai.";
    }

    if (err.response.status === 429) {
      return "Too many requests. Thodi der baad try karein.";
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
    setError("");
    setSuccess("");
  };

  const handleFile = (e) => {
    const selected = e.target.files?.[0];

    if (!selected) return;

    e.target.value = "";

    setError("");
    setSuccess("");

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    stopSpeaking();
    setFile(selected);
    resetResults();
  };

  const removeFile = () => {
    stopSpeaking();
    setFile(null);
    resetResults();

    if (cameraRef.current) cameraRef.current.value = "";
    if (galleryRef.current) galleryRef.current.value = "";
  };

  const handleScan = async () => {
    if (!file || scanning) return;

    if (!localStorage.getItem("token")) {
      setError("Please login before scanning a document.");
      return;
    }

    stopSpeaking();
    setError("");
    setSuccess("");
    setScanning(true);
    resetResults();

    try {
      const formData = new FormData();

      formData.append("image", file);
      formData.append("language", docLang.ocr);

      const { data } = await axios.post(
        `${API}/documents/scan`,
        formData,
        {
          headers: authHeaders(),
          timeout: 120000,
        }
      );

      if (!data?.text) {
        throw new Error("No readable text found in this document.");
      }

      setTexts({
        [docLang.code]: data.text,
      });

      setSourceCode(docLang.code);
      setView(docLang.code);
      setConfidence(
        typeof data.confidence === "number"
          ? data.confidence
          : null
      );

      setSuccess("Document scanned successfully!");
    } catch (err) {
      setError(
        err.message === "No readable text found in this document."
          ? err.message
          : getErrorMessage(err)
      );
    } finally {
      setScanning(false);
    }
  };

  const showLanguage = async (code) => {
    if (code === view || translating || !texts[sourceCode]) {
      return;
    }

    stopSpeaking();
    setError("");
    setSuccess("");

    if (!texts[code]) {
      setTranslating(true);

      try {
        const { data } = await axios.post(
          `${API}/documents/translate`,
          {
            text: texts[sourceCode],
            from: sourceCode,
            to: code,
          },
          {
            headers: {
              ...authHeaders(),
              "Content-Type": "application/json",
            },
            timeout: 120000,
          }
        );

        if (!data?.translatedText) {
          throw new Error("Translation returned empty text.");
        }

        setTexts((prev) => ({
          ...prev,
          [code]: data.translatedText,
        }));
      } catch (err) {
        setError(
          err.message === "Translation returned empty text."
            ? err.message
            : getErrorMessage(err)
        );

        setTranslating(false);
        return;
      }

      setTranslating(false);
    }

    setView(code);
  };

  const speak = () => {
    const synth = window.speechSynthesis;
    const text = texts[view];

    const langInfo = VIEW_LANGS.find(
      (item) => item.code === view
    );

    if (!synth || !text || !langInfo) {
      setError("Text-to-Speech is not supported on this device.");
      return;
    }

    const voices = synth.getVoices();

    const prefix = langInfo.voice.slice(0, 2).toLowerCase();

    if (
      voices.length &&
      !voices.some((v) =>
        v.lang.toLowerCase().startsWith(prefix)
      )
    ) {
      setError(
        `No ${langInfo.label} voice is available on this device.`
      );
      return;
    }

    setError("");
    synth.cancel();

    speechId.current += 1;
    const currentId = speechId.current;

    const chunks = (
      text.match(/[^.!?।\n]+[.!?।]?/g) || [text]
    )
      .map((item) => item.trim())
      .filter(Boolean);

    let completed = 0;

    chunks.forEach((chunk) => {
      const utterance = new SpeechSynthesisUtterance(chunk);

      utterance.lang = langInfo.voice;
      utterance.rate = 0.95;

      utterance.onend = () => {
        if (speechId.current !== currentId) return;

        completed += 1;

        if (completed === chunks.length) {
          setSpeaking(false);
        }
      };

      utterance.onerror = () => {
        if (speechId.current === currentId) {
          setSpeaking(false);
          setError("Audio reading stopped unexpectedly.");
        }
      };

      synth.speak(utterance);
    });

    setSpeaking(true);
  };

  const currentText = texts[view] || "";

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-8 sm:py-12">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
            <FaFileAlt size={28} />
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            ReadMitra
          </h1>

          <p className="mt-2 text-slate-500">
            Scan your document, understand its text and listen
            in your preferred language.
          </p>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Upload Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              1. Upload your document
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select a clear image of your document.
            </p>
          </div>

          <input
            ref={cameraRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={handleFile}
            className="hidden"
          />

          <input
            ref={galleryRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            className="hidden"
          />

          {!preview ? (

            <div className="rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/50 p-7 text-center sm:p-10">

              <FaImage className="mx-auto text-4xl text-teal-600" />

              <p className="mt-4 font-semibold text-slate-700">
                Choose your document image
              </p>

              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG or WEBP · Maximum 5 MB
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">

                <button
                  onClick={() => cameraRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700"
                >
                  <FaCamera /> Open Camera
                </button>

                <button
                  onClick={() => galleryRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FaImage /> Choose Image
                </button>

              </div>

            </div>

          ) : (

            <div className="overflow-hidden rounded-2xl border border-slate-200">

              <div className="flex items-center justify-between bg-slate-50 p-3">

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-700">
                    {file.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                <button
                  onClick={removeFile}
                  disabled={scanning}
                  className="ml-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40"
                >
                  <FaTrash /> Remove
                </button>

              </div>

              <div className="bg-slate-100 p-3">
                <img
                  src={preview}
                  alt="Selected document"
                  className="mx-auto max-h-80 w-full rounded-lg object-contain"
                />
              </div>

            </div>

          )}

        </section>

        {/* Language Selection */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              2. Select document language
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose the language already written in your document.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">

            {DOC_LANGS.map((lang) => (

              <button
                key={lang.code}
                onClick={() => setDocLang(lang)}
                disabled={scanning}
                className={`rounded-xl border p-4 font-semibold transition ${
                  docLang.code === lang.code
                    ? "border-teal-600 bg-teal-50 text-teal-700"
                    : "border-slate-200 text-slate-600 hover:border-teal-300"
                }`}
              >
                {lang.label}
              </button>

            ))}

          </div>

          <button
            onClick={handleScan}
            disabled={!file || scanning}
            className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-slate-900 py-4 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >

            {scanning ? (
              <>
                <FaSpinner className="animate-spin" />
                Processing Document...
              </>
            ) : (
              <>
                <FaFileAlt />
                Scan Document
              </>
            )}

          </button>

          {scanning && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Please wait while ReadMitra processes your document.
            </p>
          )}

        </section>

        {/* Results */}
        {view && (

          <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  3. Your document text
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Read, translate or listen to your document.
                </p>
              </div>

              {confidence !== null && (
                <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700">
                  Confidence: {confidence}%
                </span>
              )}

            </div>

            {/* Language switch */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">

              {VIEW_LANGS.map((lang) => (

                <button
                  key={lang.code}
                  onClick={() => showLanguage(lang.code)}
                  disabled={translating || !texts[lang.code] && !texts[sourceCode]}
                  className={`flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition ${
                    view === lang.code
                      ? "bg-white text-teal-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <FaLanguage />
                  {lang.label}
                </button>

              ))}

            </div>

            {/* Translation loader */}
            {translating && (
              <div className="mt-4 flex items-center justify-center gap-3 rounded-xl bg-teal-50 p-5 text-sm text-teal-700">
                <FaSpinner className="animate-spin" />
                Translating your document...
              </div>
            )}

            {/* Extracted text */}
            <div className="mt-4 min-h-48 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-8 text-slate-800">
              {currentText}
            </div>

            {confidence !== null && confidence < 60 && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                The extracted text may contain errors.
                Try uploading a clearer image.
              </p>
            )}

            {/* Audio */}
            <button
              onClick={speaking ? stopSpeaking : speak}
              disabled={translating || !currentText}
              className={`mt-5 flex w-full items-center justify-center gap-3 rounded-xl py-4 font-bold text-white transition disabled:opacity-40 ${
                speaking
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-teal-600 hover:bg-teal-700"
              }`}
            >
              {speaking ? (
                <>
                  <FaStop /> Stop Reading
                </>
              ) : (
                <>
                  <FaVolumeUp /> Listen to Document
                </>
              )}
            </button>

            <button
              onClick={() => {
                stopSpeaking();
                resetResults();
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <FaRedo /> Scan Another Document
            </button>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              Translations are intended for understanding.
              Please verify important medical or legal information
              with a qualified professional.
            </p>

          </section>

        )}

        <footer className="mt-8 text-center text-xs text-slate-400">
          ReadMitra · Making documents easier to read and understand.
        </footer>

      </div>

    </main>
  );
};

export default ScanPage;
