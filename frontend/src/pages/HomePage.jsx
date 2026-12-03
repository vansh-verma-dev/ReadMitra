
import { Link } from "react-router-dom";
import {
  FiFileText,
  FiCamera,
  FiGlobe,
  FiVolume2,
  FiArrowRight,
} from "react-icons/fi";

function HomePage() {
  return (
    <div className="min-h-screen bg-white text-gray-800 flex flex-col justify-between">

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-16 flex flex-col md:flex-row items-center gap-12">

        {/* Left Content */}
        <div className="flex-1 text-center md:text-left">
          <span className="inline-block bg-teal-50 text-teal-700 text-sm font-medium px-3 py-1 rounded-full mb-4">
            ReadMitra • Smart Document Assistant
          </span>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            Read Documents
            <span className="text-teal-600"> Easily</span>
          </h1>

          <p className="text-gray-600 mt-4 text-lg leading-relaxed">
            Scan your documents, convert them into clean text, and listen in Hindi or English within seconds.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link
              to="/scan"
              className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white font-medium px-8 py-3.5 rounded-xl hover:bg-teal-700 transition shadow-[0_0_18px_rgba(13,148,136,0.25)] hover:shadow-[0_0_25px_rgba(13,148,136,0.4)]"
            >
              Scan Document
              <FiArrowRight />
            </Link>
          </div>
        </div>

        {/* Right Visual Card */}
        <div className="flex-1 w-full max-w-md bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-100 rounded-3xl p-10 text-center shadow-[0_0_30px_rgba(13,148,136,0.12)]">
          <div className="w-20 h-20 bg-white rounded-2xl shadow-[0_0_20px_rgba(13,148,136,0.18)] flex items-center justify-center text-teal-600 text-4xl mx-auto">
            <FiFileText />
          </div>

          <h2 className="text-xl font-semibold mt-6 text-gray-800">
            Your Documents, Your Language
          </h2>

          <p className="text-gray-500 mt-2 text-sm">
            Scan • Translate • Listen
          </p>
        </div>

      </section>

      {/* Features Section */}
      <section className="bg-gray-50/80 border-t border-gray-100 py-16 px-6">
        <div className="max-w-5xl mx-auto">

          <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-800">
            What You Can Do
          </h2>

          <div className="grid md:grid-cols-3 gap-6 mt-10">

            {/* Scan */}
            <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-[0_0_22px_rgba(13,148,136,0.15)] hover:border-teal-200 transition">
              <FiCamera className="text-3xl text-teal-600 mb-4" />

              <h3 className="font-semibold text-lg text-gray-800">
                Scan Documents
              </h3>

              <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                Upload or capture any document and extract text instantly.
              </p>
            </div>

            {/* Translate */}
            <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-[0_0_22px_rgba(13,148,136,0.15)] hover:border-teal-200 transition">
              <FiGlobe className="text-3xl text-teal-600 mb-4" />

              <h3 className="font-semibold text-lg text-gray-800">
                Translate Text
              </h3>

              <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                Read and understand your documents easily in Hindi and English.
              </p>
            </div>

            {/* Listen */}
            <div className="bg-white p-7 rounded-2xl border border-gray-100 shadow-sm hover:shadow-[0_0_22px_rgba(13,148,136,0.15)] hover:border-teal-200 transition">
              <FiVolume2 className="text-3xl text-teal-600 mb-4" />

              <h3 className="font-semibold text-lg text-gray-800">
                Listen to Text
              </h3>

              <p className="text-gray-600 mt-2 text-sm leading-relaxed">
                Listen to the extracted text hands-free with clear voice support.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-6 text-sm text-gray-500 border-t border-gray-100">
        © 2026 ReadMitra. All rights reserved.
      </footer>

    </div>
  );
}

export default HomePage;
